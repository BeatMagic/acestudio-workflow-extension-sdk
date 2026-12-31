/**
 * The parts of the wire contract that are not generated.
 *
 * @remarks
 * The session surface — method names, handshake payload, ping, shutdown notice —
 * is generated from `Session.acerpc` into `./generated/Session.acerpc.js`. Import
 * it from there; nothing about those shapes is restated here, because a second
 * hand-written copy of a wire is how the two ends drift apart.
 *
 * What is left is the protocol version, which the schema has no construct for.
 */

/**
 * The newest bridge protocol version this SDK speaks — the framing and RPC shape,
 * distinct from the contract surface version the bindings carry. The session runs
 * on the newest version both ends speak.
 *
 * @remarks
 * Follows `kCoreSessionProtocolVersion` on the Studio side. It goes up only for a
 * change the other side cannot live with; an addition leaves it alone.
 *
 * @public
 */
export const PROTOCOL_VERSION = 2;

/**
 * The oldest bridge protocol version this SDK still speaks. A new protocol raises
 * {@link PROTOCOL_VERSION} and leaves this where it is for as long as a supported
 * ACE Studio speaks nothing newer.
 *
 * @public
 */
export const OLDEST_PROTOCOL_VERSION = 2;

/**
 * The error object a JSON-RPC peer answers with in place of a result. The host
 * puts the canonical error code on `data.code`.
 *
 * @public
 */
export interface JsonRpcFault {
  code: number;
  message: string;
  data?: unknown;
}

/**
 * A JSON-RPC 2.0 message as it arrives, before it is classified: a request has
 * `method` and `id`, a notification `method` alone, a response `id` with
 * `result` or `error`.
 *
 * @public
 */
export interface JsonRpcMessage {
  jsonrpc?: string;
  id?: number;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: JsonRpcFault;
}
