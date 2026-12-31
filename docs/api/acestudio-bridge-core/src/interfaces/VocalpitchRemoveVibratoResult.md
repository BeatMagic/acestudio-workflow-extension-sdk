# Interface: VocalpitchRemoveVibratoResult

Success payload of `vocalpitch remove-vibrato`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip holding the notes, with braces.

***

### removedCount

```ts
removedCount: number;
```

How many notes changed. 0 means the call left the project untouched and pushed no undo entry.

***

### removedNoteUuids

```ts
removedNoteUuids: string[];
```

The notes that actually lost a vibrato.

***

### skippedCount

```ts
skippedCount: number;
```

***

### skippedNoteUuids

```ts
skippedNoteUuids: string[];
```

The notes that stored no vibrato and were left alone.
