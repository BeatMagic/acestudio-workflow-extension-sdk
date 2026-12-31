# Interface: ClipSetFormantParams

Arguments for `clip set-formant`.

## Properties

### clipUuids

```ts
clipUuids: string[];
```

UUIDs of the target Audio clips. All of them change or none does.

***

### semitones

```ts
semitones: number;
```

Formant shift in semitones, -12 to 12, in steps of 0.1. `0` keeps the clip's own character.
