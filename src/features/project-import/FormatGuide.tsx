import { adapterFor } from "@/core/parsers/adapterRegistry";
import {
  javascript,
  pythonProfiles,
  multiProfiles,
  technologies,
} from "@/core/technologies/registry";
import { profiles } from "@/core/languages/catalog";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldAlt } from "@fortawesome/free-solid-svg-icons";
import "./format-guide.css";

import { useState } from "react";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { findFormats } from "./formatGuideIndex";
export function FormatGuide() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = findFormats(query);
  return (
    <div className="format-guide">
      <h3>
        <FontAwesomeIcon icon={faShieldAlt} /> {profiles.length} languages in one map
      </h3>
      <p>
        Open a single-language project or combine several. RepoGraph reads the files locally. It
        never runs your code. Open Insights after analysis to explore {technologies.length}{" "}
        technologies, including {pythonProfiles.length} Python and {javascript.length} JavaScript
        and TypeScript profiles, plus {multiProfiles.length} across 12 other languages. Check
        inferred links against the source. Search by language, filename or extension.
      </p>
      <div className="format-search">
        <SearchField
          aria-label="Find a language or extension"
          placeholder="Try CMakeLists.txt, .frag or Raku"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
        <span role="status">
          {matches.length} of {profiles.length}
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
        {matches.map(({ p, ext, names }) => {
          const adapter = adapterFor(p.id)!;
          return (
            <li key={p.id}>
              <strong>
                <LanguageIcon id={p.id} />
                {p.name}
                <span className="format-filter" title="Explorer search">{`lang:${p.id}`}</span>
              </strong>
              <code>{[...names, ...ext].join(" · ")}</code>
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
