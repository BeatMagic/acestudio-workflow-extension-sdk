# Interface: VocalpitchCarbonCopyParams

Arguments for `vocalpitch carbon-copy`.

## Properties

### begin

```ts
begin: number;
```

First clip-local tick to carbon-copy into, inclusive. Fractional ticks are kept.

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

Last clip-local tick to carbon-copy, inclusive — a brush drag covers both its boundary samples, so this span is closed at the far end where `erase`'s is half-open. Must exceed `begin`: a zero-width span is refused, not treated as a no-op. Both ends must lie inside the clip's visible ticks, `end` strictly — it names a tick the copy writes — and a span reaching past the clip is refused rather than clipped. A span wider than 1,000,000 ticks is refused too — the copy bakes one sample per tick, so width is the request's cost.
