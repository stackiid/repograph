import { compareRequest, type Reply } from "../core/comparison/job";
import { describeFailure } from "../core/diagnostics/operationError";
const send = (message: Reply) => self.postMessage(message);
self.onmessage = async ({ data }: MessageEvent<unknown>) => {
  try {
    send({ version: 1, result: await compareRequest(data) });
  } catch (error) {
    send({ version: 1, error: describeFailure(error) });
  }
};
