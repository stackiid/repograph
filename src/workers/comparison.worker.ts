import { compareRequest, type Reply } from "../core/comparison/job";
import { describeFailure } from "../core/diagnostics/operationError";
import { review } from "../core/review/review";
const send = (message: Reply) => self.postMessage(message);
self.onmessage = async ({ data }: MessageEvent<unknown>) => {
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 3 &&
    "plan" in data
  ) {
    try {
      self.postMessage({
        version: 3,
        review: await review(data.plan as Parameters<typeof review>[0]),
      });
    } catch (error) {
      self.postMessage({ version: 3, error: describeFailure(error) });
    }
    return;
  }
  try {
    send({ version: 1, result: await compareRequest(data) });
  } catch (error) {
    send({ version: 1, error: describeFailure(error) });
  }
};
