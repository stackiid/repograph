import { useState } from "react";
import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faDownload, faCode } from "@fortawesome/free-solid-svg-icons";
import { DEMO_REPOSITORIES } from "@/core/demo/sampleProjects";
type Props = {
  busy: boolean;
  load: (id: string) => void;
  download: (id: string) => void | Promise<void>;
};
const evidence = [
  ["src/main.tsx", 3],
  ["src/App.tsx", 3],
  ["src/App.tsx", 5],
] as const;
export function DemoPreview({ busy, load, download }: Props) {
  const [pending, setPending] = useState("");
  const [example, inspect] = useState(0);
  const [path, line] = evidence[example];
  return (
    <div className="demo-list">
      <p>These examples run locally and open separately from your projects.</p>
      {DEMO_REPOSITORIES.map((demo, i) => (
        <article key={demo.id}>
          <h2>{i === 0 ? "Pulse Commerce" : "Telemetry"}</h2>
          <p>
            {demo.stackLabel} · {demo.highlights.slice(0, 2).join(" · ")}
          </p>
          {i === 0 && (
            <div className="demo-code">
              <div>
                <FontAwesomeIcon icon={faCode} />
                {path} · line {line}
              </div>
              <code>{demo.files[path].split("\n")[line - 1]}</code>
              <div>
                {["App", "TopNav", "Checkout"].map((name, n) => (
                  <Button key={name} aria-pressed={example === n} onClick={() => inspect(n)}>
                    {name}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <div className="demo-actions">
            <Button
              variant={i === 0 ? "primary" : "default"}
              disabled={busy}
              onClick={() => load(demo.id)}
            >
              <FontAwesomeIcon icon={faPlay} />
              Load Demo Graph
            </Button>
            <Button
              variant="quiet"
              busy={pending === demo.id}
              disabled={busy || !!pending}
              onClick={async () => {
                setPending(demo.id);
                try {
                  await download(demo.id);
                } finally {
                  setPending("");
                }
              }}
            >
              <FontAwesomeIcon icon={faDownload} />
              Download ZIP
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
