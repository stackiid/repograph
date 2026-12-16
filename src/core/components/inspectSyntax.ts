import type { FileNode, ProjectGraph } from "../contracts/types";
import { syntaxTree } from "../parsers/javascript/program";
import { jsImports } from "../parsers/javascript/imports";
import { frameworkContext } from "../frameworks/context";
import { jsSpan, visitTree, nameOf, enclosingFunction } from "../parsers/javascript/visit";
import { readSource, sourceProblem } from "../source/document";
export interface Finding {
  kind: string;
  label: string;
  file: string;
  line: number;
  column: number;
  confidence: string;
  reason: string;
  target?: { id: string; line: number; column?: number };
}
export function inspectSyntax(graph: ProjectGraph, file: FileNode) {
  const rows: Finding[] = [],
    props = new Map<string, string>();
  const raw = readSource(graph, file.id);
  function done(note = "") {
    return { rows, props, note };
  }
  if (!["typescript", "javascript", "jsx", "tsx"].includes(file.language))
    return done("JSX details require JavaScript or TypeScript.");
  if (!raw || sourceProblem(file, raw))
    return done("Source unavailable or binary. Inline prop details are unavailable.");
  if (raw.length > 262144)
    return done("Additional syntax checks are limited to files of 256 Ki characters.");
  try {
    const tree = syntaxTree(raw, file.language);
    if (tree.errors?.length)
      return done("Recovered syntax. Additional prop and consumer details are withheld.");
    const ctx = frameworkContext(jsImports(tree.program, raw.split(/\r\n|[\r\n\u2028\u2029]/)));
    visitTree(tree.program, (node, ancestors) => {
      if (node.type !== "JSXOpeningElement" && node.type !== "CallExpression") return;
      const pos = jsSpan(node);
      const holder = enclosingFunction(ancestors)?.holder;
      const owner = (holder && "id" in holder && nameOf(holder.id)) || "Module";
      function add(kind: string, label: string, reason: string, inferred = false) {
        rows.push({
          kind,
          label: owner + " · " + label,
          file: file.id,
          line: pos.line,
          column: pos.column,
          confidence: inferred ? "inferred" : "confirmed",
          reason,
        });
      }
      if (node.type === "JSXOpeningElement") {
        const api = ctx.resolve(node.name, ancestors);
        const names = node.attributes.flatMap((a) =>
          a.type === "JSXAttribute" && a.name.type === "JSXIdentifier" ? [a.name.name] : [],
        );
        const spread = node.attributes.some((a) => a.type === "JSXSpreadAttribute");
        const details =
          (names.length
            ? " Explicit props: " +
              names.slice(0, 40).join(", ") +
              (names.length > 40 ? " and more" : "") +
              "."
            : "") + (spread ? " Spread values are unknown." : "");
        const start = jsSpan(node.name);
        props.set(start.line + ":" + start.column, details);
        if (api?.pkg === "react-redux" && api.api === "Provider") {
          const store = node.attributes.find(
            (a) => a.type === "JSXAttribute" && nameOf(a.name) === "store",
          );
          const value =
            store?.type === "JSXAttribute" && store.value?.type === "JSXExpressionContainer"
              ? nameOf(store.value.expression)
              : "";
          add(
            "Provider",
            "Redux provider" + (value ? " for " + value : ""),
            "Provider imported from react-redux." + details,
          );
        }
        if (
          node.name.type === "JSXMemberExpression" &&
          ["Consumer", "Provider"].includes(node.name.property.name)
        ) {
          const key = nameOf(node.name.object);
          if (
            key &&
            !file.frameworks?.some(
              (x) => x.role === "provider" && x.line === pos.line && x.column === pos.column,
            )
          )
            add(
              node.name.property.name,
              key + "." + node.name.property.name,
              "Member syntax suggests a context boundary. The runtime context is unknown." +
                details,
              true,
            );
        }
        return;
      }
      const api = ctx.resolve(node.callee, ancestors);
      if (!api) return;
      const arg = nameOf(node.arguments[0]);
      if (api.pkg === "react" && api.api === "useContext")
        add(
          "Consumer",
          arg || "computed context",
          "Calls React useContext. The active provider depends on the rendered tree.",
          true,
        );
      if (
        api.pkg === "react-redux" &&
        ["useSelector", "useStore", "useDispatch", "connect"].includes(api.api)
      )
        add(
          "Consumer",
          api.api,
          "Imported Redux API. The active store depends on the provider.",
          true,
        );
      if (api.pkg === "vue" && api.api === "inject")
        add(
          "Consumer",
          "Vue inject",
          "An injected dependency is requested. The provider is unknown.",
          true,
        );
      if (api.pkg === "react" && api.api === "createContext") {
        const parent = ancestors[ancestors.length - 1];
        add(
          "Context",
          parent?.type === "VariableDeclarator" ? nameOf(parent.id) || "Context" : "Context",
          "Calls createContext imported from React.",
        );
      }
    });
    return done();
  } catch {
    return {
      rows: [],
      props: new Map<string, string>(),
      note: "Could not parse this source safely. Showing indexed evidence only.",
    };
  }
}
