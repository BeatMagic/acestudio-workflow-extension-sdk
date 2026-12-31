# Interface: HandshakeParams

Parameters of `session.handshake`.

## Properties

### authToken

```ts
authToken: string;
```

The one-time session token the host minted for this peer and handed over
out of band — for a spawned child, in its environment. Single-use: one
successful handshake, and a second on the same connection is refused.

***

### oldestProtocolVersion?

```ts
optional oldestProtocolVersion?: number;
```

The oldest version the peer still speaks; absent when it speaks only
`protocolVersion`. The host picks the newest version both ends speak and
refuses the session when there is none.

***

### protocolVersion

```ts
protocolVersion: number;
```

The newest version of this wire contract that the peer speaks.

One number for the seam rather than one per driver: the MV runtime host
and the extension host serve the same core methods to the same client
library, and that library announces the same versions to whichever socket
it opens.

It goes up only for a change that breaks the other side. An addition does
not move it, so there is no minor number either.

***

### requestedCapabilities?

```ts
optional requestedCapabilities?: string[];
```

Capability names the peer asks for — profiles and/or tokens. What is
actually granted is the host's decision, and may be narrower or wider than
what was asked for: read `grantedTokens` from the result, never this list.
