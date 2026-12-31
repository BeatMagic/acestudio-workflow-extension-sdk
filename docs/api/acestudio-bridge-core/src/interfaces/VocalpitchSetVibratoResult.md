# Interface: VocalpitchSetVibratoResult

Success payload of `vocalpitch set-vibrato`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip holding the notes, with braces.

***

### count

```ts
count: number;
```

How many notes were named.

***

### fingerprint

```ts
fingerprint: Fingerprint;
```

Content token for this clip's vibratos (ADR 0088 §5). On a read, carry it into `vocalpitch set-vibrato`'s or `vocalpitch remove-vibrato`'s reserved `fingerprint` argument to fail STALE_WRITE rather than overwrite an edit that landed in between. On a write, it is the token *after* the write, so a caller chaining guarded writes does not have to re-read between them.

***

### notes

```ts
notes: {
  amplitude?: number;
  attackLevel?: number;
  attackRatio?: number;
  frequency?: number;
  hasVibrato: boolean;
  noteUuid: string;
  phase?: number;
  pos: number;
  releaseLevel?: number;
  releaseRatio?: number;
  startPos?: number;
  vibratoEnd: number;
}[];
```

One row per note named, in the order given.

#### amplitude?

```ts
optional amplitude?: number;
```

Semitones **peak to peak**, `0` .. `4`: the sine the engine applies uses half of it. Read it as the width of the swing, not its amplitude.

#### attackLevel?

```ts
optional attackLevel?: number;
```

The peak's multiplier on `amplitude`, `0` .. `1`.

#### attackRatio?

```ts
optional attackRatio?: number;
```

Where the envelope reaches its peak, as a fraction of the span from its start. `0` .. `1`, and never right of the release point `1 - releaseRatio`.

#### frequency?

```ts
optional frequency?: number;
```

Hz, `3` .. `10`.

#### hasVibrato

```ts
hasVibrato: boolean;
```

Whether the note stores a vibrato at all. Distinct from the eight fields being present, deliberately: a proposal the validity rule collapsed is not stored, and a caller must be able to tell "no vibrato here" from "eight numbers here" without inspecting each field.

#### noteUuid

```ts
noteUuid: string;
```

Stable note UUID, with braces — what `vocalpitch set-vibrato` and `vocalpitch remove-vibrato` address.

#### phase?

```ts
optional phase?: number;
```

Half-cycles, negated, `-1` .. `1`.

#### pos

```ts
pos: number;
```

Note start in clip-local ticks, the frame `clip note-content` reports. `startPos` and `vibratoEnd` below are measured from it.

#### releaseLevel?

```ts
optional releaseLevel?: number;
```

The level the envelope falls to, as a multiplier on `amplitude`, `0` .. `1`.

#### releaseRatio?

```ts
optional releaseRatio?: number;
```

Where the envelope begins falling, as a fraction measured back from the end — the point is `1 - releaseRatio`. `0` .. `1`, and never so large that its point falls left of `attackRatio`.

#### startPos?

```ts
optional startPos?: number;
```

Ticks after the note's start where the vibrato begins: `0` .. below the derived end. A write that lands at or past the end does not store this — it collapses the vibrato, the verdict the drag-end path reaches.

#### vibratoEnd

```ts
vibratoEnd: number;
```

The derived end of the vibrato's span, as ticks after the note's start — the same frame as `startPos`, so the two compare directly and the span a write fills is `[pos + startPos, pos + vibratoEnd)`. **Not stored**: it is the note group's effective tail-consonant boundary, held inside the note's own span, so it moves when the note moves and when the phoneme layout resolves differently — including when a render lands. Present on every row, whether or not a vibrato is stored, because the question it answers is "what would a write be bounded by".
