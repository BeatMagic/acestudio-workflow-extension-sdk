# Interface: AutomationRemovePointResult

Success payload of `automation remove-point`.

## Properties

### affectedCount

```ts
affectedCount: number;
```

Zero on no change. Otherwise clear and remove-point count removed points, offset counts shifted points, write counts supplied points and copy counts copied points. Ramp counts two anchors. Set-point and re-enable count one.

***

### appliedDelta?

```ts
optional appliedDelta?: number;
```

Uniform offset, absent when independent clamping produces different deltas.

***

### changed

```ts
changed: boolean;
```

Whether this edit changed the working lane.

***

### clampedCount?

```ts
optional clampedCount?: number;
```

Number of points individually limited by offset.

***

### coverage?

```ts
optional coverage?: "lane" | "range";
```

Scope of a clear or offset.

***

### created

```ts
created: boolean;
```

Whether this edit created a previously absent lane.

***

### display?

```ts
optional display?: string;
```

Formatted set-point value or ramp destination.

***

### endMusical?

```ts
optional endMusical?: string;
```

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

### fingerprint

```ts
fingerprint: Fingerprint;
```

Resulting lane token, predicted for previews and intermediate edits.

***

### limitPolicy?

```ts
optional limitPolicy?: "clamp" | "constrain" | "error";
```

Offset policy actually used.

***

### moduleId

```ts
moduleId: string;
```

***

### nativeUnit

```ts
nativeUnit: "tick";
```

***

### paramId

```ts
paramId: string;
```

***

### pointCount

```ts
pointCount: number;
```

Total points remaining on the lane.

***

### posMusical?

```ts
optional posMusical?: string;
```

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

Position of set-point or remove-point in ticks, seconds and musical time.

***

### region?

```ts
optional region?: string;
```

***

### replace?

```ts
optional replace?: "lane" | "span";
```

Replacement mode used by write.

***

### replaced?

```ts
optional replaced?: boolean;
```

True when set-point targeted an existing point.

***

### requestedDelta?

```ts
optional requestedDelta?: number;
```

Offset requested in Automation units.

***

### slot?

```ts
optional slot?: string;
```

***

### soloHeld?

```ts
optional soloHeld?: boolean;
```

Re-enabled Mute automation can still be held temporarily by Solo.

***

### sourceEndSec?

```ts
optional sourceEndSec?: number;
```

***

### sourceEndTick?

```ts
optional sourceEndTick?: number;
```

***

### sourceModuleId?

```ts
optional sourceModuleId?: string;
```

***

### sourceParamId?

```ts
optional sourceParamId?: string;
```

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

### sourceStartSec?

```ts
optional sourceStartSec?: number;
```

***

### sourceStartTick?

```ts
optional sourceStartTick?: number;
```

Source bounds in ticks and seconds. Musical labels describe the destination.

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

Copy only. The source fields describe the resolved source lane and span.

***

### startMusical?

```ts
optional startMusical?: string;
```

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

Destination span of a range clear or offset, ramp, write or copy.

***

### suspended

```ts
suspended: boolean;
```

***

### trackIndex?

```ts
optional trackIndex?: number;
```

***

### trackUuid

```ts
trackUuid: string;
```

***

### unit

```ts
unit: string;
```

Automation units: dB for Volume, pan for signed Pan, switch for 0/1 or normalized for plugin travel.

***

### value?

```ts
optional value?: number;
```

Resolved set-point value or ramp destination in Automation units.
