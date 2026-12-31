# Interface: ClipWarpGetResult

Success payload of `clip warp get`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

***

### enabled

```ts
enabled: boolean;
```

Whether Warp is on.

***

### fingerprint

```ts
fingerprint: Fingerprint;
```

Content token over the warp and the clip's place on the timeline. `clip warp write` checks it.

***

### markerCount

```ts
markerCount: number;
```

Number of entries in `markers`.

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

The Warp markers, in the order they play. With Warp off, the ones the clip keeps for when it is turned on again, in source order.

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

### mode

```ts
mode: "general" | "solo" | "speech";
```

How Warp plays a clip's audio, named for the material it suits.

***

### stretch

```ts
stretch: number;
```

The whole-clip stretch: 2 = twice as long as the unstretched clip. Heard only with Warp on.
