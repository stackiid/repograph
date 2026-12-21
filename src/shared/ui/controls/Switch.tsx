import { Input, type InputProps } from "./Input";
export function Switch(props: InputProps) {
  return <Input {...props} type="checkbox" role="switch" data-choice="switch" />;
}
