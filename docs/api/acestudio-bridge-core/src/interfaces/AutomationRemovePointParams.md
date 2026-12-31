# Interface: AutomationRemovePointParams

Arguments for `automation remove-point`.

## Properties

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
