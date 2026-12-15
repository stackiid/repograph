import type { Layer } from "../contracts/rules";
export function checkLayer(from: Layer, to: Layer) {
  if (from.name !== to.name && !from.allow.includes(to.name))
    return from.name + " does not list " + to.name + " as an allowed layer.";
}
