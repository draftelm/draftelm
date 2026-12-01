import { executePreparedRequest } from './preparedExecution';
import type { PreparedResponse } from './preparedProtocol';
const host=self as unknown as {onmessage:((e:MessageEvent)=>void)|null;postMessage:(v:PreparedResponse)=>void};
host.onmessage=e=>executePreparedRequest(e.data,response=>host.postMessage(response));
