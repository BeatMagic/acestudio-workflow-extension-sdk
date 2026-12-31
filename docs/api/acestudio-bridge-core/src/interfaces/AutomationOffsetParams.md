# Interface: AutomationOffsetParams

Arguments for `automation offset`.

## Properties

### by

```ts
by: number;
```

Signed delta in Mixer units or normalized plugin travel.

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

### limitPolicy?

```ts
optional limitPolicy?: "clamp" | "constrain" | "error";
```

Defaults to clamp. Use constrain for a uniform delta or error to refuse clipping.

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

***

### wholeLane?

```ts
optional wholeLane?: boolean;
```

Supply either wholeLane or both range boundaries.
