import { Input, type InputProps } from "./Input";
export function NumberField(props: InputProps) {
  return (
    <Input
      inputMode={props.step === "any" || Number(props.step) < 1 ? "decimal" : "numeric"}
      {...props}
      type="number"
    />
  );
}
