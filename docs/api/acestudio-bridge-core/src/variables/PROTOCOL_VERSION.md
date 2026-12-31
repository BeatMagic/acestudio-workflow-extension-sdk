# Variable: PROTOCOL\_VERSION

```ts
const PROTOCOL_VERSION: 2 = 2;
```

The newest bridge protocol version this SDK speaks — the framing and RPC shape,
distinct from the contract surface version the bindings carry. The session runs
on the newest version both ends speak.

## Remarks

Follows `kCoreSessionProtocolVersion` on the Studio side. It goes up only for a
change the other side cannot live with; an addition leaves it alone.
