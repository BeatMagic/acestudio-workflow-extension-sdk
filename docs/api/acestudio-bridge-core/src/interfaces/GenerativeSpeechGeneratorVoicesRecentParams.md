# Interface: GenerativeSpeechGeneratorVoicesRecentParams

Arguments for `generative speech-generator voices recent`.

## Properties

### provider?

```ts
optional provider?: "seedaudio" | "elevenlabs";
```

Which Speech Generator model a call addresses — the panel's model selector, and the two providers a voice-library read names. A parameter and never inferred, as on the Sound Generator: the two share nothing — each owns its own parameter set, its own price lane, its own speaking machine and its own voice catalog — so choosing one is choosing what can be asked for, what it costs and which library answers.
