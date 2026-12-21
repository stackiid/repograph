import { Input, type InputProps } from "./Input";
export function Checkbox(props: InputProps) {
  return <Input {...props} type="checkbox" data-choice="check" />;
}
