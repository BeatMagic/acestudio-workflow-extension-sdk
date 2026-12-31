# Interface: TrackGetParams

Arguments for `track get`.

## Properties

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement` (the default), `video`, `marker`, or `chord`. The regions are isolated index spaces (ADR 0104), so an index read against the wrong one names an unrelated track. Ignored beside `trackUuid`, which needs no region.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position in `region` (users see arrangement tracks numbered from 1). Mutually exclusive with `trackUuid`. Reading a vacant Arrangement row returns its region and index with trackType "Empty". The row acquires a track only on a supported write.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track UUID in braces format, or the well-known id `master` for the project's master bus. The definitive handle: it works in every region, where an index needs `region` to be read.
