# Interface: TrackGroupParams

Arguments for `track group`.

## Properties

### name?

```ts
optional name?: string;
```

Optional name of the new Group Track.

***

### trackIndices?

```ts
optional trackIndices?: number[];
```

Unfolded Arrangement rows to group, including Empty tracks. Mutually exclusive with `trackUuids`.

***

### trackUuids?

```ts
optional trackUuids?: string[];
```

UUIDs of the Arrangement tracks to group. Omit both address forms to group the selected rows.
