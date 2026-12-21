import { Button, type ButtonProps } from "./Button";
export function IconButton(props: Omit<ButtonProps, "variant"> & { "aria-label": string }) {
  return <Button {...props} variant="icon" title={props.title ?? props["aria-label"]} />;
}
