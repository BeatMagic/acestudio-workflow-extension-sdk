# Interface: GenerativeSoundGeneratorParams

Arguments for `generative sound-generator`.

## Properties

### dryRun?

```ts
optional dryRun?: boolean;
```

Validate everything, price the call, and open no job. Default false. Refused together with `--wait`: a dry run has no job to wait on.

***

### from

```ts
from: number;
```

Where the generated clip starts, in ticks.

***

### loop?

```ts
optional loop?: boolean;
```

Loop the generated sound seamlessly. Default false. **ElevenLabs only**.

***

### loudness?

```ts
optional loudness?: number;
```

Loudness multiplier, 0.5 to 2.0. Default 1.0 — the number the panel's slider shows. Mapped to the wire's -50..100 as `(x - 1) * 100`. **SeedAudio only**.

***

### model?

```ts
optional model?: "seedaudio" | "elevenlabs";
```

Which Sound Generator model a launch uses — the panel's model selector. The model is a parameter and never inferred: each owns its own duration window, parameter set and price lane, so choosing one is choosing what can be asked for and what it costs.

***

### pitchOffset?

```ts
optional pitchOffset?: number;
```

Transpose the generated sound, -12 to 12 semitones. Default 0. **SeedAudio only**. Named `pitchOffset` rather than `pitch` on purpose: the CLI/MCP surface's `pitch` family means an absolute MIDI pitch (`pitch_notation` translates it, `Semitone`), and this is a semitone delta — the panel's Pitch slider, which shows `+ N` / `- N`. The CLI spells the flag `--pitch`; the wire key says which kind of number it is.

***

### prompt

```ts
prompt: string;
```

What to generate ("rain on a tin roof, distant thunder"). On the SeedAudio model the prompt may mention references as `\@Audio1` .. `\@Audio3`, by position in `references`; a mention of a slot the call does not fill is refused. The assembled SeedAudio prompt (this text plus the panel's duration suffix) is bounded at the panel's 3000 characters.

***

### promptInfluence?

```ts
optional promptInfluence?: number;
```

How strongly the prompt steers the model, 0 to 100. Default 100. **ElevenLabs only**.

***

### references?

```ts
optional references?: {
  from?: number;
  path?: string;
  to?: number;
  verticalSelection?: {
     beginIndex?: number;
     beginRegion?: string;
     endIndex?: number;
     endRegion?: string;
     rawBegin?: number;
     rawEnd?: number;
  };
}[];
```

Reference audios, in order — the order **is** the `\@AudioN` numbering. **SeedAudio only**, and at most three (the panel's slot count). Each entry is a file or an arrangement region, in any mix.

#### from?

```ts
optional from?: number;
```

Start tick of the arrangement region to render. **The region form**, which is `from` / `to` / `verticalSelection` together.

#### path?

```ts
optional path?: string;
```

Path to a local audio file. **The file form** (one of the two).

#### to?

```ts
optional to?: number;
```

End tick (exclusive) of the arrangement region to render. **The region form**, with `from` beside it; `to` must be after `from` and the range must fall inside the 1 to 30 second reference window.

#### verticalSelection?

```ts
optional verticalSelection?: {
  beginIndex?: number;
  beginRegion?: string;
  endIndex?: number;
  endRegion?: string;
  rawBegin?: number;
  rawEnd?: number;
};
```

How a write names the vertical band it wants selected: the resolved region-local ends, or the raw view rows. One form per call. Two optional groups rather than a required band, because a caller should not have to compute the addressing it did not use. Both ends of whichever form is given are required, and every bound is inclusive, as on the read side. The resolved form is what the rest of this surface speaks, and is the one to reach for. The raw form is here for a caller that already holds screen geometry — it is not a shortcut for "I did not want to look up the region", because a raw row means nothing without knowing the view's layout.

##### verticalSelection.beginIndex?

```ts
optional beginIndex?: number;
```

Inclusive 0-based position of that end within `beginRegion`. Required with `endIndex`: one end is half a band.

##### verticalSelection.beginRegion?

```ts
optional beginRegion?: string;
```

Which index space `beginIndex` counts in. Defaults to `arrangement` when omitted, as an unqualified index does everywhere a track is addressed (ADR 0129 §1) — so a band wholly inside the arrangement names two indices and nothing else. Each end defaults on its own: a drag out of the video band into the arrangement gives `beginRegion` and lets the other end take the default.

##### verticalSelection.endIndex?

```ts
optional endIndex?: number;
```

Inclusive 0-based position of that end within `endRegion`. Required with `beginIndex`.

##### verticalSelection.endRegion?

```ts
optional endRegion?: string;
```

Which index space `endIndex` counts in. Defaults to `arrangement`, as `beginRegion` does.

##### verticalSelection.rawBegin?

```ts
optional rawBegin?: number;
```

Inclusive first row of the band, in the view's row space. Required with `rawEnd`, and refused alongside the resolved form.

##### verticalSelection.rawEnd?

```ts
optional rawEnd?: number;
```

Inclusive last row of the band, in the view's row space.

***

### to

```ts
to: number;
```

Where the generated clip ends (exclusive), in ticks. This is what fixes the generation's length.

***

### trackUuid

```ts
trackUuid: string;
```

The Audio track the generated clip lands on, by id.
