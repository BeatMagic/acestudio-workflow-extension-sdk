# Interface: InstrumentparamEraseResult

Success payload of `instrumentparam erase`.

## Properties

### changed?

```ts
optional changed?: boolean;
```

On a write or erase, whether authored data changed.

***

### clipUuid

```ts
clipUuid: string;
```

***

### coverage?

```ts
optional coverage?: {
  begin: number;
  end: number;
}[];
```

Authored Dynamic coverage. Ticks outside these spans are Auto.

#### begin

```ts
begin: number;
```

First clip-local tick.

#### end

```ts
end: number;
```

Last clip-local tick.

***

### fingerprint?

```ts
optional fingerprint?: Fingerprint;
```

Authored lane edit fingerprint, independent of synthesis.

***

### intervals?

```ts
optional intervals?: {
  begin: number;
  end: number;
}[];
```

Enabled regions of a switch notation.

#### begin

```ts
begin: number;
```

First clip-local tick.

#### end

```ts
end: number;
```

Last clip-local tick.

***

### lane

```ts
lane: string;
```

***

### layer

```ts
layer: "authored" | "realized";
```

***

### samples?

```ts
optional samples?: unknown[];
```

Realized Dynamic values in the order of ticks. Missing values are null.

***

### segments?

```ts
optional segments?: {
  points: {
     storedValue?: number;
     tick: number;
     value: number;
  }[];
}[];
```

Authored Dynamic points grouped into separate drawn segments.

#### points

```ts
points: {
  storedValue?: number;
  tick: number;
  value: number;
}[];
```

***

### ticks?

```ts
optional ticks?: number[];
```

The ticks corresponding to samples.
