# Interface: AutomationReadResult

Success payload of `automation read`.

## Properties

### available

```ts
available: boolean;
```

***

### coverage

```ts
coverage: "lane" | "range";
```

***

### empty

```ts
empty: boolean;
```

True only when the whole lane has no authored points.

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

Whole-lane content token. Pass as the reserved fingerprint argument on an edit to fail with STALE_WRITE if the lane changes.

***

### hasLane

```ts
hasLane: boolean;
```

***

### interpolation

```ts
interpolation: "curve" | "hold";
```

Effective interpolation, including controls that require hold.

***

### moduleId

```ts
moduleId: string;
```

***

### moduleName

```ts
moduleName: string;
```

***

### name

```ts
name: string;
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

Count of returned points.

***

### points

```ts
points: {
  bend: number;
  pos: number;
  value: number;
}[];
```

Authored points in ascending tick order, incoming before outgoing at a step. A range can return no points while the lane itself is nonempty.

#### bend

```ts
bend: number;
```

Outgoing curvature. Zero is straight. For a nonzero bend, exp(bend) must be finite, positive and distinct from one.

#### pos

```ts
pos: number;
```

Fractional project tick.

#### value

```ts
value: number;
```

Volume in dB, signed Pan, normalized plugin travel or 0/1 for switches.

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

### soloHeld

```ts
soloHeld: boolean;
```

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

The authored extent for lane coverage (absent when empty), or the requested inclusive boundaries for range coverage, even if no points fall inside.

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

### trackName

```ts
trackName: string;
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
