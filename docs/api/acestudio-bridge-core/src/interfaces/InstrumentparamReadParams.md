# Interface: InstrumentparamReadParams

Arguments for `instrumentparam read`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

***

### lane

```ts
lane: string;
```

***

### layer?

```ts
optional layer?: "authored" | "realized";
```

Defaults to authored. Realized is available for Dynamic.

***

### range?

```ts
optional range?: {
  begin: number;
  end: number;
};
```

Clip authored data to this range. Omit for the full lane.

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

### ticks?

```ts
optional ticks?: number[];
```

Clip-local sample ticks for realized Dynamic, in request order.
