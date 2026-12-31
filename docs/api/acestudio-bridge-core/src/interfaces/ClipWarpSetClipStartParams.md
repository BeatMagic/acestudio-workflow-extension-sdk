# Interface: ClipWarpSetClipStartParams

Arguments for `clip warp set-clip-start`.

## Properties

### atSec?

```ts
optional atSec?: number;
```

Start on what plays at this project second.

***

### atTick?

```ts
optional atTick?: number;
```

Start on what plays at this project tick.

***

### clipUuid

```ts
clipUuid: string;
```

UUID of the target Audio clip. Its Warp must be on.

***

### markerId?

```ts
optional markerId?: number;
```

Start on this Warp marker.
