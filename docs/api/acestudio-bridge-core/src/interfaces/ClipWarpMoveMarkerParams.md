# Interface: ClipWarpMoveMarkerParams

Arguments for `clip warp move-marker`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the target Audio clip. Its Warp must be on.

***

### earlierSec?

```ts
optional earlierSec?: number;
```

How far earlier to move, in seconds, measured at the earliest named marker.

***

### earlierTick?

```ts
optional earlierTick?: number;
```

How far earlier to move, in ticks.

***

### laterSec?

```ts
optional laterSec?: number;
```

How far later to move, in seconds, measured at the earliest named marker.

***

### laterTick?

```ts
optional laterTick?: number;
```

How far later to move, in ticks.

***

### markerIds

```ts
markerIds: number[];
```

Ids of the markers to move, from `clip warp get`. Several move by the same number of ticks.

***

### toSec?

```ts
optional toSec?: number;
```

Where the earliest named marker goes, in project seconds.

***

### toTick?

```ts
optional toTick?: number;
```

Where the earliest named marker goes, in project ticks. The others keep their distance from it.
