# Interface: ClipWarpDeleteMarkerResult

Success payload of `clip warp delete-marker`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

***

### deletedIds

```ts
deletedIds: number[];
```

Ids of the deleted markers, in the order given.

***

### markerCount

```ts
markerCount: number;
```

How many markers the clip has left.
