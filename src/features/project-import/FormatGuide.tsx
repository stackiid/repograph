import { adapterFor } from "@/core/parsers/adapterRegistry";
import { profiles } from "@/core/languages/catalog";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldAlt } from "@fortawesome/free-solid-svg-icons";
import "./format-guide.css";

export function FormatGuide() {
  return (
    <div className="format-guide">
      <h3>
        <FontAwesomeIcon icon={faShieldAlt} /> {profiles.length} languages in one map
      </h3>
      <p>
        Open a single-language project or combine several. RepoGraph reads the files locally. It
        never runs your code. Check inferred links against the source.
      </p>
      <ol>
        {profiles.map((p) => {
          const adapter = adapterFor(p.id)!;
          const ext = [
            ...p.extensions,
            ...(p.id === "javascript" ? [".jsx"] : p.id === "typescript" ? [".tsx"] : []),
          ];
          return (
            <li key={p.id}>
              <strong>
                <LanguageIcon id={p.id} />
                {p.name}
              </strong>
              <code>{ext.join(" · ")}</code>
              <p>{adapter.limitations}</p>
              <small>
                {Object.entries(adapter.capabilities)
                  .filter(([, supported]) => supported)
                  .map(([name]) => name.replace(/[A-Z]/g, (m) => " " + m.toLowerCase()))
                  .join(" · ")}
              </small>
            </li>
          );
        })}
      </ol>
      <p>
        HTML, CSS, JSON and Markdown also have syntax highlighting. Dynamic paths, build settings
        and generated code can leave gaps. Check Diagnostics for details.
      </p>
    </div>
  );
}
