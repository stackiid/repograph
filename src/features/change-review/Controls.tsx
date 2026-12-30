import { Input } from "@/shared/ui/controls/Input";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { useId, type ReactNode } from "react";
export function Menu({
  label,
  value,
  pick,
  options,
  disabled,
}: {
  label: string;
  value: string;
  pick: (v: string) => void;
  options: (string | [string, string])[];
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="cr-field">
      <label htmlFor={id}>{label}</label>
      <Select aria-label={label} id={id} disabled={disabled} value={value} onValueChange={pick}>
        {options.map((o) => {
          const [v, t] = typeof o === "string" ? [o, o] : o;
          return (
            <Choice value={v} key={v}>
              {t}
            </Choice>
          );
        })}
      </Select>
    </div>
  );
}
export function Pick({
  label,
  accept,
  read,
  disabled,
}: {
  label: string;
  accept: string;
  read: (f: File) => void;
  disabled?: boolean;
}) {
  return (
    <label className="cr-picker">
      <span>{label}</span>
      <Input
        aria-label={label}
        disabled={disabled}
        type="file"
        accept={accept}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) read(file);
          e.target.value = "";
        }}
      />
    </label>
  );
}
export function Tick({
  checked,
  on,
  children,
}: {
  checked: boolean;
  on: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="cr-check">
      <Checkbox checked={checked} onChange={(e) => on(e.target.checked)} />
      {children}
    </label>
  );
}
