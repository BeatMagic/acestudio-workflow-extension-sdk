# Interface: HandshakeResult

Result of `session.handshake` — the host's side of the negotiation.

## Properties

### acceptedProtocolVersion

```ts
acceptedProtocolVersion: number;
```

The protocol version this session runs on: the newest both ends speak.

***

### grantedTokens

```ts
grantedTokens: string[];
```

The session's Grant as flat, canonical, sorted token names.

***

### methodRevisions?

```ts
optional methodRevisions?: Record<string, number>;
```

Every method this Studio serves on this connection, by wire name, with its
revision. A method starts at 1 and goes up when its request gains a field, so
a field that came with revision 3 is dropped in silence by a Studio that says
2. A method is listed whether or not the session was granted it: read
`grantedTokens` for that.

***

### sessionId

```ts
sessionId: string;
```

The per-session id the host minted.

***

### studioVersion?

```ts
optional studioVersion?: string;
```

This Studio's version, `major.minor.patch`. For a log line or a message to the
user; ask `methodRevisions` whether something is there.
