# Interface: InstrumentparamWriteParams

Arguments for `instrumentparam write`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

***

### fingerprint?

```ts
optional fingerprint?: Fingerprint;
```

Optional edit fingerprint from the matching read.

***

### lane

```ts
lane: string;
```

***

### points?

```ts
optional points?: {
  storedValue?: number;
  tick: number;
  value: number;
}[];
```

Ascending sparse points for Dynamic, including a single-point stroke.

#### storedValue?

```ts
optional storedValue?: number;
```

Exact stored knot when the displayed value and lane offset cannot reconstruct it. Keep on replay of an authored point and omit when drawing a new value.

#### tick

```ts
tick: number;
```

Clip-local tick.

#### value

```ts
value: number;
```

Dynamic value in panel units, 0–1.

***

### range?

```ts
optional range?: {
  begin: number;
  end: number;
};
```

Interval to enable for a switch notation.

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
