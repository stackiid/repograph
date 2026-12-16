import { processFile, type Reply } from "./fileProtocol";
import { describeFailure } from "../core/diagnostics/operationError";
const send = (data: Reply) => self.postMessage(data);
self.onmessage = async ({ data }: MessageEvent<unknown>) => {
  try {
    send({ version: 1, result: await processFile(data) });
  } catch (err) {
    send({ version: 1, error: describeFailure(err) });
  }
};
