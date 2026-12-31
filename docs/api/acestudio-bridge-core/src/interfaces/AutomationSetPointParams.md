# Interface: AutomationSetPointParams

Arguments for `automation set-point`.

## Properties

### bend?

```ts
optional bend?: number;
```

Outgoing curvature as in Point.bend. Omit to keep an existing bend or start a new point at zero.

***

### display?

```ts
optional display?: string;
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

### posSec?

```ts
optional posSec?: number;
```

***

### posTick?

```ts
optional posTick?: number;
```

Required nonnegative project position in ticks or seconds. posTick overrides posSec.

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

### value?

```ts
optional value?: number;
```

Supply either a numeric value or hosted plugin display text.
