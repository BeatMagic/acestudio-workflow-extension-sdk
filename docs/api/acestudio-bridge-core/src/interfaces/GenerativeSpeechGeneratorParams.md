# Interface: GenerativeSpeechGeneratorParams

Arguments for `generative speech-generator`.

## Properties

### at

```ts
at: number;
```

The tick the clip starts at — the panel's Insert-at, which is wherever the playhead sits. The launch clears the model's provisional range on the track from here.

***

### dialogue?

```ts
optional dialogue?: {
  text: string;
  voiceId: string;
}[];
```

The dialogue to speak, in order — one entry per turn. At least one turn, at most four distinct voices, and all texts together at most 2000 characters. **ElevenLabs only, and required there.**

#### text

```ts
text: string;
```

What it says. Turns whose text trims to nothing are pruned from what is sent, so an empty one is refused rather than billed for nothing.

#### voiceId

```ts
voiceId: string;
```

The library voice that speaks this turn, by id.

***

### dryRun?

```ts
optional dryRun?: boolean;
```

Validate everything, price the call, and open no job. Default false. Refused together with `--wait`: a dry run has no job to wait on.

***

### loudness?

```ts
optional loudness?: number;
```

Loudness multiplier, 0.5 to 2.0. Default 1.0 — the number the panel's Loudness slider shows. **SeedAudio only.**

***

### model?

```ts
optional model?: "seedaudio" | "elevenlabs";
```

Which Speech Generator model a call addresses — the panel's model selector, and the two providers a voice-library read names. A parameter and never inferred, as on the Sound Generator: the two share nothing — each owns its own parameter set, its own price lane, its own speaking machine and its own voice catalog — so choosing one is choosing what can be asked for, what it costs and which library answers.

***

### pitchOffset?

```ts
optional pitchOffset?: number;
```

Transpose the voice, -12 to 12 semitones. Default 0. **SeedAudio only.** Named `pitchOffset` rather than `pitch` for the same reason as the Sound Generator's: this surface's `pitch` family means an absolute MIDI pitch (`pitch_notation` translates it), and this is a semitone delta — the panel's Pitch slider, which shows `+ N` / `- N`. The CLI spells the flag `--pitch`; the wire key says which kind of number it is.

***

### script?

```ts
optional script?: string;
```

The text to speak. **SeedAudio only, and required there.** `\@Name` / `\@key` mentions name the declared speakers; the script and the speakers' describe-voice preamble together are bounded at the panel's 3000 characters. An `\@` run that names no declared speaker is spoken as literal text and reported in the result's `warnings`; a mention of a name two speakers share is refused, because the reply could not be the one that was asked for.

***

### speakers?

```ts
optional speakers?: {
  description?: string;
  key?: string;
  name: string;
  reference?: {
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
  };
  voiceId?: string;
}[];
```

The speakers this script uses, in reference-slot order — up to three, and optional: with none the script is spoken by the model's own voice. **SeedAudio only.**

#### description?

```ts
optional description?: string;
```

A voice described in words ("a low, gravelly old man's voice"), which the model speaks by name. **One of the three voice forms.** At most 300 characters, and not blank.

#### key?

```ts
optional key?: string;
```

Mention key, for a name shared by several speakers. A name only one speaker declares may be mentioned by the name itself.

#### name

```ts
name: string;
```

Display name — the card's title, and what a `\@Name` mention matches. At most 50 characters, and not blank.

#### reference?

```ts
optional reference?: {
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
};
```

One reference audio for the SeedAudio model: a local audio **file**, or a **region** of the arrangement. An entry names exactly one of the two — `path`, or `from` / `to` beside a `verticalSelection` band — and naming both or neither is refused rather than guessed at. The **file** is validated at launch with the panel's own upload rules: 1 to 30 seconds, at most 10 MB, and a format the panel's upload accepts (mp3 / ogg / opus / pcm / wav). A failing file is refused `INVALID_ARG` naming the file and the rule, before any credit-charged work. The **region** is the panel's time range crossed with one vertical band, in the `selection set` vocabulary: the band in exactly one of its two forms (resolved region and index pairs, or raw rows), refused rather than guessed when both or neither are given. It is rendered at launch, dialog-free, through the panel's one-shot 48 kHz temp-file bounce — 1 to 30 seconds, the same bounds the file form is held to — and never enters the timeline; the producer then reads the rendered file exactly as it reads an uploaded one. Regions are rendered before the target range is prepared, so a reference may overlap the target. A render that fails after the launch ends that job as a cancelled one, the way a failed context render ends an `add-a-layer` job. At most three entries per launch, matching the panel's slot count; the entry's position is its `\@AudioN` ordinal, whichever form it took.

##### reference.from?

```ts
optional from?: number;
```

Start tick of the arrangement region to render. **The region form**, which is `from` / `to` / `verticalSelection` together.

##### reference.path?

```ts
optional path?: string;
```

Path to a local audio file. **The file form** (one of the two).

##### reference.to?

```ts
optional to?: number;
```

End tick (exclusive) of the arrangement region to render. **The region form**, with `from` beside it; `to` must be after `from` and the range must fall inside the 1 to 30 second reference window.

##### reference.verticalSelection?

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

##### reference.verticalSelection.beginIndex?

```ts
optional beginIndex?: number;
```

Inclusive 0-based position of that end within `beginRegion`. Required with `endIndex`: one end is half a band.

##### reference.verticalSelection.beginRegion?

```ts
optional beginRegion?: string;
```

Which index space `beginIndex` counts in. Defaults to `arrangement` when omitted, as an unqualified index does everywhere a track is addressed (ADR 0129 §1) — so a band wholly inside the arrangement names two indices and nothing else. Each end defaults on its own: a drag out of the video band into the arrangement gives `beginRegion` and lets the other end take the default.

##### reference.verticalSelection.endIndex?

```ts
optional endIndex?: number;
```

Inclusive 0-based position of that end within `endRegion`. Required with `beginIndex`.

##### reference.verticalSelection.endRegion?

```ts
optional endRegion?: string;
```

Which index space `endIndex` counts in. Defaults to `arrangement`, as `beginRegion` does.

##### reference.verticalSelection.rawBegin?

```ts
optional rawBegin?: number;
```

Inclusive first row of the band, in the view's row space. Required with `rawEnd`, and refused alongside the resolved form.

##### reference.verticalSelection.rawEnd?

```ts
optional rawEnd?: number;
```

Inclusive last row of the band, in the view's row space.

#### voiceId?

```ts
optional voiceId?: string;
```

A pre-made library voice id, from the Speech Generator's voice library. **One of the three voice forms.**

***

### speed?

```ts
optional speed?: number;
```

Speaking-speed multiplier, 0.5 to 2.0. Default 1.0 — the number the panel's Speed slider shows. **SeedAudio only.**

***

### stability?

```ts
optional stability?: number;
```

How stable the delivery is, 0.0 to 1.0. Default 0.5, passed to the model as-is. **ElevenLabs only.**

***

### trackUuid

```ts
trackUuid: string;
```

The Audio track the generated clip lands on, by id.
