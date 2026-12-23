import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { Button } from "../controls/Button";
import { enterPanel, dismissPanel } from "./motion";

interface Request {
  title: string;
  subject: string;
  detail: string;
  action: string;
}
type Ask = (request: Request) => Promise<boolean>;
const ConfirmationContext = createContext<Ask | null>(null);
export function useConfirmation() {
  const ask = useContext(ConfirmationContext);
  if (!ask) throw new Error("Missing confirmation host");
  return ask;
}

export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const [request, show] = useState<Request | null>(null);
  const waiting = useRef<((approved: boolean) => void) | null>(null);
  const ask = useCallback<Ask>(
    (options) =>
      new Promise((resolve) => {
        if (waiting.current) {
          resolve(false);
          return;
        }
        waiting.current = resolve;
        show(options);
      }),
    [],
  );
  useLayoutEffect(
    () => () => {
      waiting.current?.(false);
      waiting.current = null;
    },
    [],
  );
  function answer(approved: boolean) {
    const resolve = waiting.current;
    waiting.current = null;
    show(null);
    resolve?.(approved);
  }
  return (
    <ConfirmationContext.Provider value={ask}>
      {children}
      {request && createPortal(<Confirmation request={request} answer={answer} />, document.body)}
    </ConfirmationContext.Provider>
  );
}

function Confirmation({ request, answer }: { request: Request; answer: (ok: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const decide = (ok: boolean) => dismissPanel(ref.current, () => answer(ok));
  const safe = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!,
      previous = document.activeElement;
    dialog.showModal();
    safe.current?.focus();
    const stop = enterPanel(dialog);
    return () => {
      stop();
      dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-modal="true"
      className="ui-ask"
      aria-labelledby="rg-ask-title"
      aria-describedby="rg-ask-detail"
      onCancel={(e) => {
        e.preventDefault();
        decide(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          const choices = e.currentTarget.querySelectorAll("button");
          choices[document.activeElement === choices[0] ? 1 : 0].focus();
        }
      }}
    >
      <span className="ui-caution">
        <FontAwesomeIcon icon={faTriangleExclamation} />
      </span>
      <h2 id="rg-ask-title">{request.title}</h2>
      <div id="rg-ask-detail">
        <strong>{request.subject}</strong>
        <p>{request.detail}</p>
      </div>
      <div className="ui-ask-actions">
        <Button ref={safe} onClick={() => decide(false)}>
          Cancel
        </Button>
        <Button variant="danger" onClick={() => decide(true)}>
          {request.action}
        </Button>
      </div>
    </dialog>
  );
}
