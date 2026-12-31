# Interface: ClipWarpWriteParams

Arguments for `clip warp write`.

## Properties

### dryRun?

```ts
optional dryRun?: boolean;
```

`true` to answer what the write would do and change nothing.

***

### from

```ts
from: {
  clipUuid: string;
  enabled?: boolean;
  fingerprint: Fingerprint;
  markerCount?: number;
  markers: {
     id?: number;
     musical?: string;
     sec?: number;
     sourceSec: number;
     tick?: number;
  }[];
  mode?: "general" | "solo" | "speech";
  stretch?: number;
};
```

The document `clip warp get` returns, edited.

#### clipUuid

```ts
clipUuid: string;
```

UUID of the clip.

#### enabled?

```ts
optional enabled?: boolean;
```

As read. `clip warp set` changes it.

#### fingerprint

```ts
fingerprint: Fingerprint;
```

The token of the read. The write is refused with `STALE_WRITE` when the clip's warp or place changed since.

#### markerCount?

```ts
optional markerCount?: number;
```

Ignored: the count is the length of `markers`.

#### markers

```ts
markers: {
  id?: number;
  musical?: string;
  sec?: number;
  sourceSec: number;
  tick?: number;
}[];
```

The markers the clip should have, in any order. At least one.

#### mode?

```ts
optional mode?: "general" | "solo" | "speech";
```

How Warp plays a clip's audio, named for the material it suits.

#### stretch?

```ts
optional stretch?: number;
```

As read. `clip stretch` changes it.
