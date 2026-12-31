# Interface: VocalpitchEraseResult

Success payload of `vocalpitch erase`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

The clip erased from.

***

### fingerprint

```ts
fingerprint: Fingerprint;
```

The drawn curve's content token *after* the erase — what to carry into the next guarded write without re-reading.

***

### requested

```ts
requested: {
  begin: number;
  end: number;
};
```

A clip-local tick span in **fractional** ticks. `f64` where the sibling `TickRange` is `i32`, because the voicing mask stores its bounds verbatim rather than using them to address a per-tick cell, and the gestures that write it land wherever the pointer was. Rounding a stored bound to an integer on the way out would report an edge the clip does not have, and feeding that back in would move it. The mask reads it **half-open**, `[begin, end)`, and `erase` / `set-voicing` take their spans that way too.

#### begin

```ts
begin: number;
```

Inclusive.

#### end

```ts
end: number;
```

Exclusive.
