# Interface: TrackMoveParams

Arguments for `track move`.

## Properties

### after?

```ts
optional after?: string;
```

Insert as siblings after this track's entire subtree, addressed by UUID.

***

### before?

```ts
optional before?: string;
```

Insert as siblings before this track, addressed by UUID.

***

### into?

```ts
optional into?: string;
```

Append after the last child row of this Group Track, addressed by UUID.

***

### region?

```ts
optional region?: string;
```

Index space of `trackIndices`: `arrangement` (default), `video`, or `marker`.

***

### toTopLevel?

```ts
optional toTopLevel?: boolean;
```

When true, place tracks after the last top-level Arrangement track.

***

### trackIndices?

```ts
optional trackIndices?: number[];
```

Indices of tracks to move, in `region`. Mutually exclusive with `trackUuids`.

***

### trackUuids?

```ts
optional trackUuids?: string[];
```

UUIDs of tracks to move, all in one region.
