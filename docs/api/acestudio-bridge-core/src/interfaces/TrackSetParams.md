# Interface: TrackSetParams

Arguments for `track set`.

## Properties

### color?

```ts
optional color?: string;
```

Palette color hex string, e.g. `#EB4F44`. Must be one of the values `color-palette` returns. Also affects the default color for new clips on this track. The master bus has no color.

***

### folded?

```ts
optional folded?: boolean;
```

Set the fold state of a Group Track. A fold affects the Arrangement view and adds no undo entry. Its descendants keep their unfolded indices.

***

### gain?

```ts
optional gain?: number;
```

Volume gain in **decibels**: -70 (effectively silent) to +6, with 0 = unity and negative values attenuating. Out-of-range values are refused with `INVALID_ARG`, not clamped. The only property the master bus accepts.

***

### monitor?

```ts
optional monitor?: boolean;
```

Whether the track monitors its live input. The master bus has no monitor switch, and this field lands no undo entry.

***

### mute?

```ts
optional mute?: boolean;
```

Set the addressed track's own Mute switch. The master bus has no mute.

***

### pan?

```ts
optional pan?: number;
```

Stereo pan on the mixer's **±10 scale**: -10 (full left) to +10 (full right), 0 = center. This is the scale the mixer strip displays, NOT the normalized -1.0…1.0 pan convention some other DAWs use. The master bus has no pan.

***

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement` (the default), `video`, `marker`, or `chord`. The regions are isolated index spaces (ADR 0104), so an index read against the wrong one names an unrelated track. Ignored beside `trackUuid`, which needs no region.

***

### solo?

```ts
optional solo?: boolean;
```

Set this track's Solo switch. Soloing a Group Track plays its existing mix. The master bus has no solo.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position in `region` (users see arrangement tracks numbered from 1). Mutually exclusive with `trackUuid` — the master bus has no index, so `trackUuid: "master"` is how you reach it.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track UUID in braces format, e.g. `\{12345678-abcd-...\}`, or the well-known id `master` for the project's master bus. The definitive handle: it works in every region, where an index needs `region` to be read.
