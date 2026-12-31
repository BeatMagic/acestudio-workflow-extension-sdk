# Interface: ClipBeatContentParams

Arguments for `clip beat-content`.

## Properties

### clipIndex?

```ts
optional clipIndex?: number;
```

Clip index within the track (0-based). Pair with `trackIndex`.

***

### clipUuid?

```ts
optional clipUuid?: string;
```

Stable clip UUID, as `clip list` reports it.

***

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement` (the default), `video`, `marker`, or `chord`. The regions are isolated index spaces (ADR 0104), so an index read against the wrong one names an unrelated track (ADR 0129 §1).

***

### trackIndex?

```ts
optional trackIndex?: number;
```

Track position (0-based) in `region`. Pair with `clipIndex`.
