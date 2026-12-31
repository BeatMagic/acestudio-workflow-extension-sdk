# Interface: VocalpitchSetVibratoParams

Arguments for `vocalpitch set-vibrato`.

## Properties

### amplitude?

```ts
optional amplitude?: number;
```

Semitones **peak to peak**, `0` .. `4` — half of it is the sine's amplitude. Held to the band by the rule.

***

### attackLevel?

```ts
optional attackLevel?: number;
```

The peak's multiplier on `amplitude`, `0` .. `1`.

***

### attackRatio?

```ts
optional attackRatio?: number;
```

Where the envelope reaches its peak, as a fraction of the span from its start, `0` .. `1`. A value that would land right of the release point (`1 - releaseRatio`) is pulled back to it rather than stored crossing it.

***

### frequency?

```ts
optional frequency?: number;
```

Hz, `3` .. `10`. Held to the band by the rule.

***

### noteUuids

```ts
noteUuids: string[];
```

UUIDs of the Sing notes to write, from `clip note-content`. All must be in the same clip, and every one is resolved before anything is written, so a bad name halfway down the list leaves the notes before it alone.

***

### phase?

```ts
optional phase?: number;
```

Half-cycles, negated, `-1` .. `1`. Held to the band by the rule.

***

### releaseLevel?

```ts
optional releaseLevel?: number;
```

The level the envelope falls to, as a multiplier on `amplitude`, `0` .. `1`.

***

### releaseRatio?

```ts
optional releaseRatio?: number;
```

Where the envelope begins falling, as a fraction measured back from the end, `0` .. `1`.

***

### startPos?

```ts
optional startPos?: number;
```

Ticks after the note's start where the vibrato begins. Refused nowhere here: the rule holds it at or above `0` and collapses the vibrato when it reaches the derived end, which `vocalpitch vibrato` reports.
