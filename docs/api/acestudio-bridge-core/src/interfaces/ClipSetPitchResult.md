# Interface: ClipSetPitchResult

Success payload of `clip set-pitch`.

## Properties

### clips

```ts
clips: {
  changed: boolean;
  clipUuid: string;
  pitch: number;
  previousPitch: number;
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

#### pitch

```ts
pitch: number;
```

Pitch now, in semitones.

#### previousPitch

```ts
previousPitch: number;
```

Pitch before the call, in semitones.

***

### updatedCount

```ts
updatedCount: number;
```

How many clips changed. `0` adds no undo entry.
