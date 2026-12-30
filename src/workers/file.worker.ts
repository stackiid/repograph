import { displayGraph } from "../core/security/sessionSource";
import { processFile, type Reply } from "./fileProtocol";
import { describeFailure } from "../core/diagnostics/operationError";
const send = (data: Reply) => self.postMessage(data);
self.onmessage = async ({ data }: MessageEvent<unknown>) => {
  try {
    const result = await processFile(data);
    send({ version: 1, result: result instanceof Blob ? result : displayGraph(result) });
  } catch (err) {
    send({ version: 1, error: describeFailure(err) });
  }
};
