# Interface: ClipSetReversedResult

Success payload of `clip set-reversed`.

## Properties

### clips

```ts
clips: {
  changed: boolean;
  clipUuid: string;
  reversed: boolean;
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

#### reversed

```ts
reversed: boolean;
```

Whether the clip now plays backwards.

***

### updatedCount

```ts
updatedCount: number;
```

How many clips changed. `0` adds no undo entry.
