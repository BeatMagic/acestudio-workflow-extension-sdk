# Interface: ClipSetPitchParams

Arguments for `clip set-pitch`.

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

Transposition in semitones, -24 to 24, in steps of 0.1. `0` plays the clip at its own pitch.
