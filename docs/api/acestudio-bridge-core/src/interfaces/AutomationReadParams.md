# Interface: AutomationReadParams

Arguments for `automation read`.

## Properties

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

Mixer (mixer) or persistent plugin UUID. Excludes slot.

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

Defaults to arrangement. Ignored with trackUuid.

***

### slot?

```ts
optional slot?: string;
```

Zero-based insert index or instrument. Omit both slot and moduleId for the Mixer.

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

Omit all boundaries for the whole lane. Otherwise supply both inclusive ends with end greater than start. Use nonnegative project ticks or seconds. Ticks take precedence over seconds at each boundary.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

Zero-based index in region.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Braced UUID or master. Supply exactly one of trackUuid and trackIndex.
