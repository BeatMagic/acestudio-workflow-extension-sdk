# Interface: AutomationWriteParams

Arguments for `automation write`.

## Properties

### dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

***

### from?

```ts
optional from?: {
  coverage: "lane" | "range";
  endTick?: number;
  fingerprint: Fingerprint;
  interpolation: "curve" | "hold";
  moduleId: string;
  paramId: string;
  points: {
     bend: number;
     pos: number;
     value: number;
  }[];
  startTick?: number;
  trackUuid: string;
};
```

The authored fields of an automation read result. Display labels, slot positions, cached counts and suspension are informational only. For range coverage, use span replacement and keep every point within the original inclusive startTick and endTick boundaries.

#### coverage

```ts
coverage: "lane" | "range";
```

#### endTick?

```ts
optional endTick?: number;
```

#### fingerprint

```ts
fingerprint: Fingerprint;
```

Original whole-lane content token checked automatically by write.

#### interpolation

```ts
interpolation: "curve" | "hold";
```

#### moduleId

```ts
moduleId: string;
```

#### paramId

```ts
paramId: string;
```

#### points

```ts
points: {
  bend: number;
  pos: number;
  value: number;
}[];
```

#### startTick?

```ts
optional startTick?: number;
```

#### trackUuid

```ts
trackUuid: string;
```

***

### interpolation?

```ts
optional interpolation?: "curve" | "hold";
```

Omit to preserve interpolation. Changing a populated lane requires replace lane. Curve is unavailable on controls that require hold, including Mute and insert On/Off.

***

### moduleId?

```ts
optional moduleId?: string;
```

***

### param?

```ts
optional param?: string;
```

Required with points. Use the opaque key from targets or list.

***

### points?

```ts
optional points?: {
  bend?: number;
  pos: number;
  value: number;
}[];
```

Nonempty, finite, nonnegative and nondecreasing positions. At most two points per tick (incoming then outgoing). Respect control bounds and discrete steps. Span requires distinct first and last ticks. Use lane for a single point.

#### bend?

```ts
optional bend?: number;
```

Defaults to zero. Outgoing curvature as in Point.bend.

#### pos

```ts
pos: number;
```

Fractional project tick.

#### value

```ts
value: number;
```

In the units of Point.value.

***

### region?

```ts
optional region?: string;
```

***

### replace?

```ts
optional replace?: "lane" | "span";
```

Default span preserves the surrounding curve. Only lane replaces every point.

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
