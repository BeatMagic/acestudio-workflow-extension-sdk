# Interface: AutomationRampParams

Arguments for `automation ramp`.

## Properties

### bend?

```ts
optional bend?: number;
```

Outgoing curvature as in Point.bend. Defaults to zero.

***

### bounded?

```ts
optional bounded?: boolean;
```

Resume the original curve at the end and keep the preceding curve intact.

***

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

### endValue

```ts
endValue: number;
```

Destination in lane units, including -70 dB for silence on Mixer Volume.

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

Opaque parameter key returned by targets or list.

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

### startSec?

```ts
optional startSec?: number;
```

***

### startTick?

```ts
optional startTick?: number;
```

Supply both boundaries as in ReadParams (nonnegative, end after start, ticks win over seconds).

***

### startValue?

```ts
optional startValue?: number;
```

Omit to start at the curve value or the current control on an empty lane.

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
