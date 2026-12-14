import { adapters } from "@/core/parsers/adapterRegistry";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle, faShieldAlt } from "@fortawesome/free-solid-svg-icons";

export function FormatGuide() {
  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-3">
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
        <FontAwesomeIcon icon={faShieldAlt} className="text-[var(--accent-primary)]" />
        Coverage & Static Analysis Scope
      </div>
      <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
        {adapters.map((adapter) => (
          <li key={adapter.id}>
            <strong>{adapter.displayName}</strong> ({adapter.supportedLanguages.join(", ")}).
            <p>{adapter.limitations}</p>
            <p>
              Capabilities:{" "}
              {Object.entries(adapter.capabilities)
                .filter(([, supported]) => supported)
                .map(([name]) => name.replace(/[A-Z]/g, (m) => " " + m.toLowerCase()))
                .join(", ")}
              .
            </p>
          </li>
        ))}
        <li className="flex items-start gap-2">
          <FontAwesomeIcon
            icon={faExclamationTriangle}
            className="text-[var(--status-warning)] mt-1 text-[10px] shrink-0"
          />
          <span>
            <strong className="text-[var(--text-primary)]">Honest Limits:</strong> Runtime
            reflection, dependency injection containers, and dynamic string expressions cannot be
            proven statically and are flagged transparently as unresolved or candidates.
          </span>
        </li>
      </ul>
    </div>
  );
}
