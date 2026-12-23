import { useEffect, useState } from "react";

// Mount only during pending work. Let quick cache hits skip the indicator.
export function GraphLoader({
  immediate = false,
  large = false,
}: {
  immediate?: boolean;
  large?: boolean;
}) {
  const [ready, show] = useState(immediate);
  useEffect(() => {
    if (immediate) return;
    const timer = setTimeout(() => show(true), 150);
    return () => clearTimeout(timer);
  }, [immediate]);
  if (!ready) return null;
  return (
    <span aria-hidden="true" className={"node-loader" + (large ? " node-loader-large" : "")}>
      <i />
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
