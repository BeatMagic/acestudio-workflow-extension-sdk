# Interface: AutomationClearParams

Arguments for `automation clear`.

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

Clear all points. Otherwise supply both inclusive range boundaries.
