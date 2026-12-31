# Interface: ClipNormalizeResult

Success payload of `clip normalize`.

## Properties

### clips

```ts
clips: {
  changed: boolean;
  clipUuid: string;
  gain: number;
  previousGain: number;
}[];
```

One row per clip, in the order given.

#### changed

```ts
changed: boolean;
```

Whether the call changed this clip. `false` for a silent source, for a clip already at the target, and for one the gain range holds.

#### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

#### gain

```ts
gain: number;
```

Clip gain now, in decibels.

#### previousGain

```ts
previousGain: number;
```

Clip gain before the call, in decibels.

***

### updatedCount

```ts
updatedCount: number;
```

How many clips changed. `0` adds no undo entry.
