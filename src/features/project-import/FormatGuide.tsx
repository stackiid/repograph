import { adapterFor } from "@/core/parsers/adapterRegistry";
import { profiles } from "@/core/languages/catalog";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldAlt } from "@fortawesome/free-solid-svg-icons";
import "./format-guide.css";

import { useState } from "react";
import { SearchField } from "@/shared/ui/controls/SearchField";
const entries = profiles.map((p) => ({
  p,
  ext: [
    ...p.extensions,
    ...Object.keys(p.claims ?? {}),
    ...(p.id === "javascript" ? [".jsx"] : p.id === "typescript" ? [".tsx"] : []),
  ],
}));
export function FormatGuide() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = entries.filter(({ p, ext }) =>
    term.startsWith(".")
      ? ext.includes(term)
      : [p.name, p.id, p.badge, ...ext].some((v) => v.toLowerCase().includes(term)),
  );

  return (
    <div className="format-guide">
      <h3>
        <FontAwesomeIcon icon={faShieldAlt} /> {profiles.length} languages in one map
      </h3>
      <p>
        Open a single-language project or combine several. RepoGraph reads the files locally. It
        never runs your code. Check inferred links against the source.
      </p>
      <div className="format-search">
        <SearchField
          aria-label="Find a language or extension"
          placeholder="Language or extension"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
        <span role="status">
          {matches.length} of {entries.length}
        </span>
      </div>
      {term.startsWith(".") && matches.length > 1 && (
        <p>
          Several languages use this extension. RepoGraph checks declarations in the file to choose
          a language.
        </p>
      )}
      {!matches.length && (
        <p>No language found. Try a file extension such as .m or a shorter name.</p>
      )}
      <ol>
        {matches.map(({ p, ext }) => {
          const adapter = adapterFor(p.id)!;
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
