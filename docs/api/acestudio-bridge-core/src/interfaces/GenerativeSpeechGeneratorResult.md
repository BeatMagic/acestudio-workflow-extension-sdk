# Interface: GenerativeSpeechGeneratorResult

Success payload of `generative speech-generator`.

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

What one Speech Generator call costs — the panel's own credit estimate, the same arithmetic its Generate action pre-checks with.

#### cost?

```ts
optional cost?: number;
```

Credits the call costs, after the server's rounding rule. Absent when the pricing table has not landed yet — or has no lane for this model — on a real launch, which the conservative preflight lets through; a dry run waits for the table, so the field is present there.

#### model

```ts
model: "seedaudio" | "elevenlabs";
```

Which Speech Generator model a call addresses — the panel's model selector, and the two providers a voice-library read names. A parameter and never inferred, as on the Sound Generator: the two share nothing — each owns its own parameter set, its own price lane, its own speaking machine and its own voice catalog — so choosing one is choosing what can be asked for, what it costs and which library answers.

#### quantity

```ts
quantity: number;
```

How many of them: the characters of what is actually sent — the assembled SeedAudio prompt, or the sum of the dialogue's texts, which is what the server bills (doc §6).

#### unit

```ts
unit: string;
```

What the cost is counted in — always "character" for this tool.

***

### from?

```ts
optional from?: number;
```

Tick position the placed clip will start at — the requested `at`.

***

### jobClass

```ts
jobClass: string;
```

The job class: "speech-generator".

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

Tick position the provisional range ends at (exclusive). This is the panel's estimate of how long the speech will take, rounded into the project's grid; the clip that lands has its own real length.

***

### trackUuid

```ts
trackUuid: string;
```

The track the result will be placed on, as a braced UUID. With arrangement-region references the target is prepared only once their renders land, so when this track holds a clip in the range the result lands on a new row inserted above it instead.

***

### warnings?

```ts
optional warnings?: {
  code: string;
  hint?: string;
  message: string;
}[];
```

What the call did differently from what was asked, when anything. The one today is `SPEECH_MENTION_UNMATCHED`: an `\@` run in `script` matched no declared speaker, so it was spoken as literal text.

#### code

```ts
code: string;
```

SCREAMING_SNAKE_CASE identifier, registered in the CLI's `error-codes` topic beside the error codes.

#### hint?

```ts
optional hint?: string;
```

What to do about it if it was not intended. Absent where the message leaves nothing to act on.

#### message

```ts
message: string;
```

What happened, composed at the warning site.
