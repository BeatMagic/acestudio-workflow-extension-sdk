# Interface: VocalpitchReadResult

Success payload of `vocalpitch read`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

The clip read from.

***

### count?

```ts
optional count?: number;
```

Elements per dense level: one per clip-local tick, so the last covers tick `posBegin + count - 1`. Absent on `user`.

***

### fingerprint

```ts
fingerprint: Fingerprint;
```

Content token for the drawn curve (ADR 0088 §5). Carry it into `vocalpitch write`'s or `vocalpitch erase`'s reserved `fingerprint` argument to fail STALE_WRITE rather than overwrite an edit that landed in between.

***

### level

```ts
level: "user" | "ai" | "combined" | "final";
```

One of the four levels of the pitch pipeline, in derivation order. These are not layers of a parameter: pitch has two sources (`ai`, `user`) and two merges (`combined`, `final`), and a level is what a caller asks to read rather than a layer a write picks. `user` is the only store, so a write takes no level and this roster never appears on one.

***

### points

```ts
points: unknown;
```

The level's values. For `user`: `[[tick, value], …]` anchors, with `[tick, null]` a gap marker that ends the segment before it, so disjoint drawn stretches round-trip without the gap being interpolated over. For `ai`, `combined` and `final`: one value per clip-local tick from `posBegin` — a plain array under `encoding: json` (`null` at a gap), a `PointsEnvelope` under `base64` (a NaN bit pattern at a gap). A gap is "no value here": on `ai` an unsynthesized stretch, on `combined` a tick neither the echo nor the drawn curve covers, on `final` one with no curve to encode. It is never 0 — 0 is a legal MIDI pitch and, on `final`, the unvoiced encoding, which the `voicing` block is what distinguishes. No IDL type spans these shapes, so this field is declared `json` — see `PointsEnvelope`'s doc comment.

***

### posBegin?

```ts
optional posBegin?: number;
```

Clip-local tick of element 0 of a dense level's `points`. Absent on `user`, whose anchors carry their own ticks.

***

### voicing

```ts
voicing: {
  spans?: {
     begin: number;
     end: number;
     mode: "voiced" | "unvoiced";
  }[];
  support?: {
     begin: number;
     end: number;
  }[];
  unvoiced: {
     begin: number;
     end: number;
  }[];
};
```

The voicing that rides every level's reply, holding what voicing means at that level. Voicing is part of the pitch data, not a neighbour of it: the mask shares the pitch curve's life (ADR 0153 §6), so a level read reports it rather than making a caller ask a second question.

#### spans?

```ts
optional spans?: {
  begin: number;
  end: number;
  mode: "voiced" | "unvoiced";
}[];
```

The explicit overrides stored on the project, clipped to the read window, ascending and non-overlapping. Present on `level: user` only, the level whose support carries them. Empty means nothing is pinned here, not that the singer is silent here.

#### support?

```ts
optional support?: {
  begin: number;
  end: number;
}[];
```

The ticks the drawn curve covers — where a voicing write may land, as half-open spans. Present on `level: user` only: the other three levels report no store of their own, and their values are already derived.

#### unvoiced

```ts
unvoiced: {
  begin: number;
  end: number;
}[];
```

The clip-local tick ranges the singer produces no voiced sound in, derived voicing and stored overrides merged. Present on every level. On `level: final` the values inside these ranges carry 0, which is also a legal MIDI pitch — this block is what makes that consumable.
