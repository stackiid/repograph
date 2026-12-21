import { Input } from "@/shared/ui/controls/Input";
import { NumberField } from "@/shared/ui/controls/NumberField";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { families, type Profile } from "@/core/profiles/schema";
const thresholds = [
  ["maxJsx", "JSX uses per file"],
  ["maxFanOut", "Outgoing file links"],
  ["maxLines", "Lines per file"],
  ["maxBranches", "Branch decisions"],
] as const;
export function ProfileFields({ value: p, edit }: { value: Profile; edit: (p: Profile) => void }) {
  return (
    <>
      <div className="ins-grid">
        <label>
          Profile name
          <Input
            maxLength={64}
            value={p.name}
            onChange={(e) => edit({ ...p, name: e.target.value })}
          />
        </label>
        <label>
          Folder scope (optional)
          <Input
            placeholder="src/"
            value={p.folder}
            maxLength={256}
            onChange={(e) => edit({ ...p, folder: e.target.value })}
          />
        </label>
      </div>
      <h3>Flag counts above these limits</h3>
      <p>
        Use whole numbers from 0 through 100000. A folder must end in / and is relative to the
        project.
      </p>
      <div className="ins-grid">
        {thresholds.map(([key, label]) => (
          <label key={key}>
            {label}
            <NumberField
              type="number"
              min={0}
              max={100000}
              value={Number.isNaN(p[key]) ? "" : p[key]}
              onChange={(e) => edit({ ...p, [key]: e.target.valueAsNumber })}
            />
          </label>
        ))}
      </div>
      <label className="rg-check">
        <Checkbox
          type="checkbox"
          checked={p.cycles}
          onChange={(e) => edit({ ...p, cycles: e.target.checked })}
        />
        Include cycle members
      </label>
      <fieldset>
        <legend>Scanner findings to include</legend>
        <div className="ins-grid">
          {families.map((name) => (
            <label className="rg-check" key={name}>
              <Checkbox
                type="checkbox"
                checked={p.rules.includes(name)}
                onChange={(e) =>
                  edit({
                    ...p,
                    rules: e.target.checked
                      ? [...p.rules, name]
                      : p.rules.filter((x) => x !== name),
                  })
                }
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
