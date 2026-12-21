import { Input, type InputProps } from "./Input";
export function Radio(props: InputProps) {
  return <Input {...props} type="radio" data-choice="radio" />;
}
