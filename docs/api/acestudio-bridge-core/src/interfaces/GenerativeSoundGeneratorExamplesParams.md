# Interface: GenerativeSoundGeneratorExamplesParams

Arguments for `generative sound-generator examples`.

## Properties

### model?

```ts
optional model?: "seedaudio" | "elevenlabs";
```

Which Sound Generator model a launch uses — the panel's model selector. The model is a parameter and never inferred: each owns its own duration window, parameter set and price lane, so choosing one is choosing what can be asked for and what it costs.
