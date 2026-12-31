# Interface: ClipWarpAddMarkerParams

Arguments for `clip warp add-marker`.

## Properties

### atSec?

```ts
optional atSec?: number;
```

Pin what plays at this project second.

***

### atTick?

```ts
optional atTick?: number;
```

Pin what plays at this project tick. Fractions allowed.

***

### clipUuid

```ts
clipUuid: string;
```

UUID of the target Audio clip. Its Warp must be on.

***

### sourceSec?

```ts
optional sourceSec?: number;
```

Pin this moment of the source file, in seconds from its start, where it plays now. A beat from `clip beat-content` goes here.
