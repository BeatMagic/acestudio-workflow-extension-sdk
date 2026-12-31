# Interface: GenerativeSoundGeneratorResult

Success payload of `generative sound-generator`.

## Properties

### cancellable

```ts
cancellable: boolean;
```

Whether `job cancel` will be honored for this job.

***

### delivery

```ts
delivery: string;
```

How this class delivers results. Always "direct" here: the result auto-places as one attributed undo entry.

***

### dryRun

```ts
dryRun: boolean;
```

Whether this answer came from a dry run.

***

### estimate

```ts
estimate: {
  cost?: number;
  model: "seedaudio" | "elevenlabs";
  quantity: number;
  unit: string;
};
```

What one Sound Generator call costs — the panel's own credit estimate, the same arithmetic its Generate action pre-checks with.

#### cost?

```ts
optional cost?: number;
```

Credits the call costs, after the server's rounding rule. Absent only when the pricing table has not landed yet on a real launch, which the conservative preflight lets through; a dry run waits for the table, so the field is present there.

#### model

```ts
model: "seedaudio" | "elevenlabs";
```

Which Sound Generator model a launch uses — the panel's model selector. The model is a parameter and never inferred: each owns its own duration window, parameter set and price lane, so choosing one is choosing what can be asked for and what it costs.

#### quantity

```ts
quantity: number;
```

How many of them: the target range's duration in seconds, the figure the request's `duration_sec` and the prompt's duration suffix use.

#### unit

```ts
unit: string;
```

What the cost is counted in — always "second" for this tool.

***

### from?

```ts
optional from?: number;
```

Tick position the placed clip will start at.

***

### jobClass

```ts
jobClass: string;
```

The job class: "sound-generator".

***

### jobId?

```ts
optional jobId?: string;
```

The launched job's id. Absent on a dry run, which opens no job. When present it is the handle `job get` / `job wait` / `job cancel` take.

***

### to?

```ts
optional to?: number;
```

Tick position the placed clip will end at (exclusive). The range is the requested duration, which is also the provisional extent of the placement: the clip that lands may be shorter or longer, exactly as in the panel.

***

### trackUuid

```ts
trackUuid: string;
```

The track the result will be placed on, as a braced UUID. With arrangement-region references the target is prepared only once their renders land, so when this track holds a clip in the range the result lands on a new row inserted above it instead.
