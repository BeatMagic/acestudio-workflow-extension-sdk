# Interface: ClipWarpAddMarkerResult

Success payload of `clip warp add-marker`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

***

### marker

```ts
marker: {
  id: number;
  musical?: string;
  sec?: number;
  sourceSec: number;
  tick?: number;
};
```

One Warp marker: a moment of the source file pinned to a position on the project timeline.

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
