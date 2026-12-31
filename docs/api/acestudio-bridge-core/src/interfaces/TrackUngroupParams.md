# Interface: TrackUngroupParams

Arguments for `track ungroup`.

## Properties

### region?

```ts
optional region?: string;
```

Index space for trackIndex. Defaults to arrangement.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

Unfolded Arrangement row of the Group Track. Mutually exclusive with trackUuid.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

UUID of the Group Track to dissolve.
