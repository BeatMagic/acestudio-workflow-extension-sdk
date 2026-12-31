# Interface: GenerativeStemSplitterResult

Success payload of `generative stem-splitter`.

## Properties

### cancellable

```ts
cancellable: boolean;
```

***

### clipUuid

```ts
clipUuid: string;
```

The source clip being split.

***

### delivery

```ts
delivery: string;
```

Always "direct".

***

### from

```ts
from: number;
```

Where the split part starts, in ticks: the span asked for, cut to the clip. The stems land here, and the source is cut here.

***

### jobClass

```ts
jobClass: string;
```

Always "stem-splitter".

***

### jobId

```ts
jobId: string;
```

***

### mode?

```ts
optional mode?: "basic" | "professional" | "advanced" | "customized";
```

Which stem set a split produces — the Stem Splitter panel's four choices. `basic` and `professional` are free; `advanced` and `customized` bill their own SKUs. That is why the mode is a parameter and never inferred: a caller choosing between them is choosing what to spend.

***

### to

```ts
to: number;
```

Where the split part ends (exclusive), in ticks. The source is turned off between `from` and here.

***

### trackUuids

```ts
trackUuids: string[];
```

The tracks prepared to receive the stems, in stem order, directly below the source clip's track, as braced UUIDs: a row there that was free over the split part is reused, the others inserted. They are empty over that part; each stem lands in its own track as the job settles.
