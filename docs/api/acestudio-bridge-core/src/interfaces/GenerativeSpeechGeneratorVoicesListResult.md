# Interface: GenerativeSpeechGeneratorVoicesListResult

Success payload of `generative speech-generator voices list`.

## Properties

### count

```ts
count: number;
```

How many voices this answer carries.

***

### error?

```ts
optional error?: string;
```

Why the listing is empty, when it is empty because the fetch did not land: `Timeout` (the wait expired) or `FetchFailed` (the fetch answered an error). Both mean "ask again". Absent on a normal answer, including an empty one the server really answered — read it before concluding anything from zero rows.

***

### hasMore?

```ts
optional hasMore?: boolean;
```

**ElevenLabs only.** Whether another page exists after this one.

***

### nextPage?

```ts
optional nextPage?: number;
```

**ElevenLabs only.** The page `hasMore` points at. Absent when there is none.

***

### page?

```ts
optional page?: number;
```

**ElevenLabs only.** The page this answer names, echoed.

***

### pageSize?

```ts
optional pageSize?: number;
```

**ElevenLabs only.** The page size this answer was read at, echoed.

***

### provider

```ts
provider: "seedaudio" | "elevenlabs";
```

Which Speech Generator model a call addresses — the panel's model selector, and the two providers a voice-library read names. A parameter and never inferred, as on the Sound Generator: the two share nothing — each owns its own parameter set, its own price lane, its own speaking machine and its own voice catalog — so choosing one is choosing what can be asked for, what it costs and which library answers.

***

### voices

```ts
voices: {
  accent?: string;
  age?: string;
  category?: string;
  gender?: string;
  languages?: string[];
  name: string;
  previewUrl?: string;
  scenario?: string;
  style?: string;
  useCase?: string;
  voiceId: string;
}[];
```

The provider's voices: SeedAudio's catalog (or the subset its filters named), ElevenLabs' one page. Empty when `error` is set.

#### accent?

```ts
optional accent?: string;
```

**ElevenLabs only.** One of `accent`'s filter values.

#### age?

```ts
optional age?: string;
```

**ElevenLabs only.** One of `age`'s filter values.

#### category?

```ts
optional category?: string;
```

**ElevenLabs only.** One of `category`'s filter values.

#### gender?

```ts
optional gender?: string;
```

One of `gender`'s filter values.

#### languages?

```ts
optional languages?: string[];
```

The languages the voice speaks, as the provider names them — SeedAudio pre-splits its own list, ElevenLabs de-duplicates same-family locales.

#### name

```ts
name: string;
```

#### previewUrl?

```ts
optional previewUrl?: string;
```

Where a preview of the voice can be heard. Reported, never played: no verb here has an audio path, and downloading the preview is a listener's convenience rather than a capability.

#### scenario?

```ts
optional scenario?: string;
```

SeedAudio: the scenario the voice is filed under, one of `scenario`'s filter values. ElevenLabs: the long description on the card.

#### style?

```ts
optional style?: string;
```

SeedAudio: the display description under the name. ElevenLabs: a one-word tag ("gentle").

#### useCase?

```ts
optional useCase?: string;
```

**ElevenLabs only.** One of `use_case`'s filter values.

#### voiceId

```ts
voiceId: string;
```

The id the launch takes as a speaker's `voiceId` or a dialogue turn's `voiceId`. An id here is an id the launch accepts — that is the point of the read.
