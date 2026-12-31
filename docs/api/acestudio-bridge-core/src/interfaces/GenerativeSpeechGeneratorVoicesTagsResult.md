# Interface: GenerativeSpeechGeneratorVoicesTagsResult

Success payload of `generative speech-generator voices tags`.

## Properties

### count

```ts
count: number;
```

How many dimensions this answer carries.

***

### dimensions

```ts
dimensions: {
  key: string;
  label: string;
  options: {
     count: number;
     emoji?: string;
     label: string;
     value: string;
  }[];
}[];
```

The dimensions, in the server's own display order. Empty when `error` is set.

#### key

```ts
key: string;
```

The provider's own query key for this dimension: `scenario`, `language` and `gender` on SeedAudio; `use_case`, `language`, `gender`, `age`, `accent`, `style` and `category` on ElevenLabs. `voices list` takes the same name in this surface's spelling — the camelCase of it, so `use_case` is the one key that differs (`useCase`, `--use-case`).

#### label

```ts
label: string;
```

The dimension's display name.

#### options

```ts
options: {
  count: number;
  emoji?: string;
  label: string;
  value: string;
}[];
```

***

### error?

```ts
optional error?: string;
```

Why the dimensions are empty, when the fetch did not land: `Timeout` or `FetchFailed`. Same contract as the listing's.

***

### provider

```ts
provider: "seedaudio" | "elevenlabs";
```

Which Speech Generator model a call addresses — the panel's model selector, and the two providers a voice-library read names. A parameter and never inferred, as on the Sound Generator: the two share nothing — each owns its own parameter set, its own price lane, its own speaking machine and its own voice catalog — so choosing one is choosing what can be asked for, what it costs and which library answers.
