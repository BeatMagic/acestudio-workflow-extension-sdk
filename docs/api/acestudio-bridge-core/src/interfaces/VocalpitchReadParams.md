# Interface: VocalpitchReadParams

Arguments for `vocalpitch read`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

Clip id, as reported by `clip list` (braced form).

***

### encoding?

```ts
optional encoding?: "base64" | "json";
```

Wire encoding of a dense point payload. `json` is the default: points travel as a plain array of numbers with `null` at a gap, which costs nothing to read with `jq` and keeps a curve inspectable without tooling. `base64` travels as the self-describing little-endian envelope (see `PointsEnvelope`), a gap a NaN bit pattern — bit-exact and compact, which is what a long curve wants. The encoding applies to `dense` payloads only: a points-shaped payload always travels as `[[tick, value], …]` JSON anchors whatever this argument says — its ticks and shape are self-describing, so there is nothing to encode. Declared here because more than one group carries a curve read: the `vocalparam` layer surface and the `vocalpitch` level surface both take it (`vocalparam read` / `write`, `vocalpitch read`).

***

### level

```ts
level: "user" | "ai" | "combined" | "final";
```

One of the four levels of the pitch pipeline, in derivation order. These are not layers of a parameter: pitch has two sources (`ai`, `user`) and two merges (`combined`, `final`), and a level is what a caller asks to read rather than a layer a write picks. `user` is the only store, so a write takes no level and this roster never appears on one.

***

### rangeBegin?

```ts
optional rangeBegin?: number;
```

First clip-local tick to read. Defaults to the clip's visible start. Bounds a dense level's grid and `user`'s anchors alike.

***

### rangeEnd?

```ts
optional rangeEnd?: number;
```

Clip-local tick to read up to, exclusive. Defaults to the clip's visible end.
