# Interface: VocalpitchWriteParams

Arguments for `vocalpitch write`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

Clip id, as reported by `clip list` (braced form).

***

### points

```ts
points: unknown;
```

The replacement anchors: `[[tick, value], …]`, strictly ascending by tick, values in absolute semitones on MIDI numbering (`valueRange` `0`-`127`), a `[tick, null]` entry a gap marker. The write replaces the span from its first to its last anchor. The anchors land exactly — the stored curve's monotonic Hermite interpolation passes through its control points, and a read returns the stored points rather than resampled ones — so N points written are N points read back, ticks and values identical, however dense. Nothing is thinned on the way in: a per-tick payload is not a lossy payload. The cost is that a very dense curve is one the Pitch Anchor tool cannot aim inside (ADR 0153 §7); that is the caller's choice and it is visible on read-back. A gap-only payload is the erase form: the span it names holds nothing afterwards. Per-segment voicing is two writes, or `vocalpitch set-voicing` afterwards. There is one write shape, and this is it: a dense array (one value per tick) and the base64 envelope are both refused, because a point sequence carries its own ticks and a dense-looking curve is just a point sequence with more points in it.

***

### voicing?

```ts
optional voicing?: "voiced" | "unvoiced";
```

What a *stored* span's mode can be: `VoicingMode` minus `auto`. A narrower roster than the one a `set-voicing` write accepts, for the same reason a stored span cannot carry `auto`: a type that admits a value the host never produces lies about the operation, and here it would push an impossible branch onto every consumer. It is also the roster `WriteParams.voicing` takes, because the pencil's modifier keys force one of two states rather than erasing.
