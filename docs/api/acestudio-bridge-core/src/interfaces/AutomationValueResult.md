# Interface: AutomationValueResult

Success payload of `automation value`.

## Properties

### available

```ts
available: boolean;
```

***

### currentDisplay?

```ts
optional currentDisplay?: string;
```

Formatted live control value when available.

***

### currentValue?

```ts
optional currentValue?: number;
```

Live control value when available. It can differ from the suspended curve.

***

### empty

```ts
empty: boolean;
```

True only when the whole lane has no authored points.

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

### origin

```ts
origin: "curve" | "control";
```

Source of value on this lane.

***

### paramId

```ts
paramId: string;
```

***

### posMusical?

```ts
optional posMusical?: string;
```

***

### posSec

```ts
posSec: number;
```

***

### posTick

```ts
posTick: number;
```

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

***

### value

```ts
value: number;
```

Evaluated value at posTick in Automation units.
