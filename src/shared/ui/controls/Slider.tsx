import { Input, type InputProps } from "./Input";
export function Slider({ min = 0, max = 100, ...props }: InputProps) {
  return <Input min={min} max={max} {...props} type="range" data-slider="" />;
}
