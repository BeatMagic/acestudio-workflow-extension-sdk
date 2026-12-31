# Interface: InstrumentparamListLanesResult

Success payload of `instrumentparam list-lanes`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

***

### lanes

```ts
lanes: {
  key: string;
  maxValue?: number;
  minValue?: number;
  name: string;
  type: "dynamic" | "switch" | "slide";
}[];
```

Lanes in the current leader's Piano Roll tab order.

#### key

```ts
key: string;
```

#### maxValue?

```ts
optional maxValue?: number;
```

#### minValue?

```ts
optional minValue?: number;
```

#### name

```ts
name: string;
```

#### type

```ts
type: "dynamic" | "switch" | "slide";
```
