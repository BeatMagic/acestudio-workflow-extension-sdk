# Interface: AutomationTargetsParams

Arguments for `automation targets`.

## Properties

### filter?

```ts
optional filter?: string;
```

Case-insensitive glob over the whole name or parameter key.

***

### moduleId?

```ts
optional moduleId?: string;
```

Limit to mixer or a persistent plugin UUID. Excludes slot.

***

### regex?

```ts
optional regex?: boolean;
```

Interpret filter as an unanchored regular expression.

***

### region?

```ts
optional region?: string;
```

Index space for trackIndex (default arrangement). Ignored with trackUuid.

***

### slot?

```ts
optional slot?: string;
```

Limit to an insert index or instrument. Excludes moduleId.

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

Track UUID in braces or master. Supply exactly one of trackUuid and trackIndex.
