import { Button } from "@/shared/ui/controls/Button";
import { Tabs } from "@/shared/ui/navigation/Tabs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { sources, type Method } from "./methods";
export function SourceTabs({
  method,
  change,
  count,
  busy,
}: {
  method: Method;
  change: (id: Method) => void;
  count: number;
  busy: boolean;
}) {
  return (
    <Tabs className="source-tabs" aria-label="Project source">
      {sources.map(({ id, label, icon }) => (
        <Button
          key={id}
          variant="tab"
          id={"pick-" + id}
          role="tab"
          aria-controls="import-panel"
          aria-selected={method === id}
          tabIndex={method === id ? 0 : -1}
          disabled={busy}
          onClick={() => change(id)}
        >
          <FontAwesomeIcon icon={icon} />
          <span>{label}</span>
          {id === "saved" && count > 0 && (
            <span className="saved-count" aria-hidden="true">
              {count}
            </span>
          )}
        </Button>
      ))}
    </Tabs>
  );
}
