# Interface: AutomationListParams

Arguments for `automation list`.

## Properties

### region?

```ts
optional region?: string;
```

Index space for trackIndex (default arrangement). Ignored with trackUuid.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

Zero-based Track index in region.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track UUID in braces or master. Supply at most one Track address.
