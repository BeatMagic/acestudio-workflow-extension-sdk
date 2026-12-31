# Interface: GenerativeSpeechGeneratorVoicesListParams

Arguments for `generative speech-generator voices list`.

## Properties

### accent?

```ts
optional accent?: string;
```

**ElevenLabs only.** One of `accent`'s values.

***

### age?

```ts
optional age?: string;
```

**ElevenLabs only.** One of `age`'s values.

***

### category?

```ts
optional category?: string;
```

**ElevenLabs only.** One of `category`'s values.

***

### gender?

```ts
optional gender?: string;
```

One of `gender`'s values, on both providers.

***

### language?

```ts
optional language?: string;
```

One of `language`'s values, on both providers.

***

### page?

```ts
optional page?: number;
```

**ElevenLabs only.** Which page to read, 0-based. Defaults to 0, the first page. **SeedAudio answers whole and refuses a page** — there is nothing to page through.

***

### pageSize?

```ts
optional pageSize?: number;
```

**ElevenLabs only.** How many voices one page holds, 1 to 100. Defaults to 30, the page size the panel's picker reads at. The cap is this surface's own: one call must stay bounded, and the panel never asks for more than one page's worth at a time either. **SeedAudio answers whole and refuses a page size.**

***

### provider?

```ts
optional provider?: "seedaudio" | "elevenlabs";
```

Which Speech Generator model a call addresses — the panel's model selector, and the two providers a voice-library read names. A parameter and never inferred, as on the Sound Generator: the two share nothing — each owns its own parameter set, its own price lane, its own speaking machine and its own voice catalog — so choosing one is choosing what can be asked for, what it costs and which library answers.

***

### scenario?

```ts
optional scenario?: string;
```

**SeedAudio only.** One of `scenario`'s values.

***

### search?

```ts
optional search?: string;
```

What the provider's search matches. SeedAudio's is fuzzy over style / description / accent; ElevenLabs' matches names and descriptions.

***

### style?

```ts
optional style?: string;
```

**ElevenLabs only.** One of `style`'s values: a one-word tone tag.

***

### useCase?

```ts
optional useCase?: string;
```

**ElevenLabs only.** One of `use_case`'s values.
