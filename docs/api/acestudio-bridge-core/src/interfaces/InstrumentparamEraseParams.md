# Interface: InstrumentparamEraseParams

Arguments for `instrumentparam erase`.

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

### range

```ts
range: {
  begin: number;
  end: number;
};
```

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
