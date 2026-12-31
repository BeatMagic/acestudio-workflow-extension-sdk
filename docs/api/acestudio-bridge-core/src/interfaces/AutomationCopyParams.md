# Interface: AutomationCopyParams

Arguments for `automation copy`.

## Properties

### dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

***

### endSec?

```ts
optional endSec?: number;
```

***

### endTick?

```ts
optional endTick?: number;
```

***

### moduleId?

```ts
optional moduleId?: string;
```

***

### param

```ts
param: string;
```

Opaque destination key returned by targets or list.

***

### posSec?

```ts
optional posSec?: number;
```

***

### posTick?

```ts
optional posTick?: number;
```

Destination start in project time. Required nonnegative project position in ticks or seconds. posTick overrides posSec.

***

### region?

```ts
optional region?: string;
```

***

### slot?

```ts
optional slot?: string;
```

***

### sourceModuleId?

```ts
optional sourceModuleId?: string;
```

***

### sourceParam

```ts
sourceParam: string;
```

Opaque source key returned by targets or list.

***

### sourceRegion?

```ts
optional sourceRegion?: string;
```

***

### sourceSlot?

```ts
optional sourceSlot?: string;
```

***

### sourceTrackIndex?

```ts
optional sourceTrackIndex?: number;
```

***

### sourceTrackUuid?

```ts
optional sourceTrackUuid?: string;
```

Source address as in ReadParams. The source lane must contain points.

***

### startSec?

```ts
optional startSec?: number;
```

***

### startTick?

```ts
optional startTick?: number;
```

Source span in project time. The receipt returns these boundaries as sourceStartTick and sourceEndTick because startTick and endTick there describe the destination. Supply both boundaries as in ReadParams (nonnegative, end after start, ticks win over seconds).

***

### trackIndex?

```ts
optional trackIndex?: number;
```

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.
