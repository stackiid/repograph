import { Input, type InputProps } from "./Input";
export function SearchField(props: InputProps) {
  return (
    <Input enterKeyHint="search" autoComplete="off" spellCheck={false} {...props} type="search" />
  );
}
