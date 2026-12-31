# Variable: OLDEST\_PROTOCOL\_VERSION

```ts
const OLDEST_PROTOCOL_VERSION: 2 = 2;
```

The oldest bridge protocol version this SDK still speaks. A new protocol raises
[PROTOCOL\_VERSION](PROTOCOL_VERSION.md) and leaves this where it is for as long as a supported
ACE Studio speaks nothing newer.
