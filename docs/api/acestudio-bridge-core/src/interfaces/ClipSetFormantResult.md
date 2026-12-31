# Interface: ClipSetFormantResult

Success payload of `clip set-formant`.

## Properties

### clips

```ts
clips: {
  changed: boolean;
  clipUuid: string;
  formant: number;
  previousFormant: number;
}[];
```

One row per clip, in the order given.

#### changed

```ts
changed: boolean;
```

Whether the call changed this clip.

#### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

#### formant

```ts
formant: number;
```

Formant now, in semitones.

#### previousFormant

```ts
previousFormant: number;
```

Formant before the call, in semitones.

***

### updatedCount

```ts
updatedCount: number;
```

How many clips changed. `0` adds no undo entry.
