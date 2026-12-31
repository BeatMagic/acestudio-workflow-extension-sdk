# Interface: ClipWarpWriteResult

Success payload of `clip warp write`.

## Properties

### addedCount

```ts
addedCount: number;
```

How many markers were added.

***

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

***

### deletedCount

```ts
deletedCount: number;
```

How many markers were deleted.

***

### dryRun

```ts
dryRun: boolean;
```

Whether this was a preview.

***

### markers

```ts
markers: {
  id: number;
  musical?: string;
  sec?: number;
  sourceSec: number;
  tick?: number;
}[];
```

The markers the clip has now, or would have in a preview. All three counts at `0` add no undo entry.

#### id

```ts
id: number;
```

The marker's id. Unique within the clip, saved with the project, and unchanged by a move.

#### musical?

```ts
optional musical?: string;
```

`tick` as `bar.beat.tick`, counting bars and beats from 1. Absent with Warp off.

#### sec?

```ts
optional sec?: number;
```

Where that moment plays, in project seconds. Absent with Warp off.

#### sourceSec

```ts
sourceSec: number;
```

The moment it pins, in seconds from the start of the source file: the axis `clip beat-content` reports beats on, whether or not the clip is reversed. Fixed once the marker exists.

#### tick?

```ts
optional tick?: number;
```

Where that moment plays, in fractional project ticks. Absent with Warp off, when nothing plays there.

***

### movedCount

```ts
movedCount: number;
```

How many markers moved.
