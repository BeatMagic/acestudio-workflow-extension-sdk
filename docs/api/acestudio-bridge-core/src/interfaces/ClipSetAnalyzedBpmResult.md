# Interface: ClipSetAnalyzedBpmResult

Success payload of `clip set-analyzed-bpm`.

## Properties

### analyzedBpm?

```ts
optional analyzedBpm?: number;
```

Analyzed BPM now. Absent when there is none.

***

### changed

```ts
changed: boolean;
```

Whether the call changed the clip. `false` adds no undo entry.

***

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

***

### previousBpm?

```ts
optional previousBpm?: number;
```

Analyzed BPM before the call. Absent when there was none.
