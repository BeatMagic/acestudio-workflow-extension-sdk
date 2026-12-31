# Interface: VoiceSeedsParams

Arguments for `voice seeds`.

## Properties

### community?

```ts
optional community?: boolean;
```

Include seeds from community voices you have collected. The app's Voice seeds list leaves these out, and `blend add` refuses them as the list does, so they are listed for reading only. Without this flag the listing is exactly the seeds a blend can take.

***

### keyword?

```ts
optional keyword?: string;
```

Filter by name substring, case-insensitive.

***

### model?

```ts
optional model?: string;
```

Only list seeds a blend on this model can use, by model name or generation. Omit to list every seed you own.
