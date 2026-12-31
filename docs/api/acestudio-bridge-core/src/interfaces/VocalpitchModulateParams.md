# Interface: VocalpitchModulateParams

Arguments for `vocalpitch modulate`.

## Properties

### amount

```ts
amount: number;
```

The factor applied to the drawn curve's excursions around the note's own pitch: `0` flattens toward a straight line, `1` is identity, and above `1` exaggerates. The tool's own bound is `[0, 4]` — refused outside it rather than clamped, so a caller that asked for 8 gets an error rather than an edit it did not ask for. **Applied to the values, not remembered as a factor.** Nothing is stored that could be re-evaluated, so calls compound: `0` followed by `1` leaves the span flat, because the first call already erased the excursions and the second scales a flat curve by one. Undo is the way back, not a second call.

***

### begin

```ts
begin: number;
```

First clip-local tick to modulate, inclusive. Fractional ticks are kept.

***

### clipUuid

```ts
clipUuid: string;
```

Clip id, as reported by `clip list` (braced form).

***

### end

```ts
end: number;
```

Last clip-local tick to modulate, inclusive, for the reason `carbon-copy`'s is: the tool's range covers both boundary samples. Must exceed `begin`: a zero-width span is refused, not treated as a no-op. Both ends must lie inside the clip's visible ticks, `end` strictly — it names a tick the scale writes — and a span reaching past the clip is refused rather than clipped. A span wider than 1,000,000 ticks is refused too — its carbon copy bakes one sample per tick, so width is the request's cost.
