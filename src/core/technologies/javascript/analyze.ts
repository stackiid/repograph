import type { FileNode } from "../../contracts/files";
import type { TechnologyFinding } from "../../contracts/technologies";
import type { JsSignal } from "./syntax";
import type { javascriptIndex } from "./workspaces";
import { jsProduct, supportedSignal } from "./profiles";
import { scriptRanges } from "../../languages/scriptSections";

const conventions: [string, RegExp][] = [
  ["next", /^(?:src\/)?(?:app\/(?:.*\/)?(?:page|layout|route)|pages\/.+)\.[cm]?[jt]sx?$/],
  ["nuxt", /^(?:app\/)?(?:pages\/.+\.vue|server\/api\/.+\.[jt]s)$/],
  [
    "@sveltejs/kit",
    /^(?:src\/)?routes\/(?:.*\/)?\+(?:page|layout|server)(?:\.server)?\.(?:js|ts|svelte)$/,
  ],
  ["gatsby", /^(?:src\/pages\/.+|gatsby-(?:node|browser|ssr))\.[jt]sx?$/],
  ["@remix-run/react", /^app\/routes\/.+\.[jt]sx?$/],
];
export function javascriptFacts(
  index: ReturnType<typeof javascriptIndex>,
  node: FileNode,
  signals: JsSignal[],
  source: string,
  emit: (t: TechnologyFinding) => void,
) {
  const scope = index.scopeFor(node.path);
  for (const row of index.evidence.get(node.path) ?? []) {
    const id = jsProduct(row.name, true);
    if (!id) continue;
    const { rule, version, line, column } = row;
    emit({
      id,
      scope,
      rule,
      line,
      column,
      ...(version ? { version } : {}),
      ...(row.key !== row.name && row.key.length <= 100 ? { alias: row.key } : {}),
    });
  }
  const seen = new Set<string>();
  for (const s of signals) {
    const ref = index.resolve(node.path, s.module);
    if (!ref) continue;
    const id = jsProduct(ref.module);
    if (!id || !supportedSignal(id, s, ref.module)) continue;
    seen.add(id);
    const alias = ref.alias ?? s.alias;
    const client = id === "socket-io" && ref.module.startsWith("socket.io-client");
    emit({
      id,
      scope,
      line: s.line,
      column: s.column,
      rule: s.rule,
      ...(alias && /^[\w@.$/-]{1,100}$/.test(alias) ? { alias } : {}),
      ...(id === "socket-io" ? { side: client ? "client" : "server" } : {}),
    });
  }
  if (!source) return;
  const path = node.path.slice(scope ? scope.length + 1 : 0);
  const kind = /\.(astro|vue|svelte)$/i.exec(path)?.[1].toLowerCase();
  if (kind) {
    const section = scriptRanges(node.path, source)[0];
    if (section) {
      const line = source.slice(0, section.start).split(/\r\n|[\r\n\u2028\u2029]/).length;
      emit({ id: kind, scope, rule: "container", line, column: 1 });
    }
  }
  for (const [dep, re] of conventions) {
    if (!re.test(path)) continue;
    const rule = index.lookup(scope, dep);
    const id = jsProduct(dep)!;
    if (seen.has(id) || (rule && !rule.local && rule.name === dep))
      emit({ id, scope, rule: "fileRoute", line: 1, column: 1 });
  }
  const config =
    /^(next|nuxt|astro|jest|vitest|playwright|cypress|gatsby|svelte)\.config\.[cm]?[jt]s$/.exec(
      path,
    )?.[1];
  if (config) {
    const dep = config === "playwright" ? "@playwright/test" : config;
    const id = jsProduct(dep)!;
    const rule = index.lookup(scope, dep);
    if (seen.has(id) || (rule && !rule.local && rule.name === dep))
      emit({ id, scope, rule: "configuration", line: 1, column: 1 });
  }
}
