import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// The URL carries the view only. No repository, snapshot or source data goes into history.
export function useWorkspaceRoute(hasProject: boolean) {
  const [hash, show] = useState(() => location.hash);
  const hadProject = useRef(false);
  useEffect(() => {
    const change = () => show(location.hash);
    window.addEventListener("hashchange", change);
    window.addEventListener("popstate", change);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("popstate", change);
    };
  }, []);
  const open = useCallback(() => {
    if (location.hash !== "#workspace")
      history.pushState(null, "", location.pathname + "#workspace");
    show("#workspace");
  }, []);
  useLayoutEffect(() => {
    if (hadProject.current && !hasProject && location.hash === "#workspace") {
      history.replaceState(null, "", location.pathname);
      show("");
    }
    hadProject.current = hasProject;
  }, [hasProject]);
  const chooseSource = useCallback(() => {
    history.pushState(null, "", location.pathname);
    show("");
  }, []);
  return { chooseSource, open, inWorkspace: hash === "#workspace" };
}
