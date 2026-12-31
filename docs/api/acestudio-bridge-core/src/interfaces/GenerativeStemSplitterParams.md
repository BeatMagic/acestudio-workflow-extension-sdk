# Interface: GenerativeStemSplitterParams

Arguments for `generative stem-splitter`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

The audio clip to split, by id. Its stem tracks are inserted below its source track.

***

### from?

```ts
optional from?: number;
```

Where the part to split starts, in ticks. Defaults to the clip's start. A span reaching past either edge of the clip splits the part inside it, as the panel splits the part of a clip its selection covers.

***

### mode?

```ts
optional mode?: "basic" | "professional" | "advanced" | "customized";
```

Which stem set a split produces — the Stem Splitter panel's four choices. `basic` and `professional` are free; `advanced` and `customized` bill their own SKUs. That is why the mode is a parameter and never inferred: a caller choosing between them is choosing what to spend.

***

### prompt?

```ts
optional prompt?: string;
```

Which sound to isolate, in words ("just the horns"). **`mode` "customized" only**, and required there: a prompt that is blank once trimmed names no sound and is refused.

***

### removeReverb?

```ts
optional removeReverb?: boolean;
```

Strip reverb from the separated vocal. Off by default. **"basic" and "professional" only** — the two fine-grained modes do not support it.

***

### to?

```ts
optional to?: number;
```

Where the part to split ends (exclusive), in ticks. Defaults to the clip's end.
