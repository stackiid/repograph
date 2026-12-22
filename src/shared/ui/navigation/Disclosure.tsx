import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
export function Disclosure({ children, ...props }: ComponentPropsWithRef<"details">) {
  return (
    <details data-disclosure="" {...props}>
      {Children.map(children, (child) =>
        isValidElement<{ children: ReactNode }>(child) && child.type === "summary"
          ? cloneElement(
              child,
              {},
              <>
                <FontAwesomeIcon className="ui-caret" icon={faChevronRight} />
                {child.props.children}
              </>,
            )
          : child,
      )}
    </details>
  );
}
