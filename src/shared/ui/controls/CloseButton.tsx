import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { IconButton } from "./IconButton";
import type { ButtonProps } from "./Button";

export function CloseButton({
  "aria-label": label = "Close",
  ...props
}: Omit<ButtonProps, "children" | "variant" | "className">) {
  return (
    <IconButton {...props} className="ui-close" aria-label={label}>
      <FontAwesomeIcon icon={faXmark} />
    </IconButton>
  );
}
