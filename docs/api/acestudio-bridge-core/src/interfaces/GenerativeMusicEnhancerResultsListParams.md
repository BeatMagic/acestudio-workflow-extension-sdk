# Interface: GenerativeMusicEnhancerResultsListParams

Arguments for `generative music-enhancer results list`.

## Properties

### page?

```ts
optional page?: number;
```

1-based page. Default 1, the newest results.

***

### pageSize?

```ts
optional pageSize?: number;
```

Rows per page, 1..50. Default 10, the panel's own page size.

***

### refresh?

```ts
optional refresh?: boolean;
```

Drop the cached page window for this session and re-read. Off by default.

***

### session

```ts
session: string;
```

The session's task id, as `sessions list` reports it. Required: the Result list is always one session's, exactly as in the panel.
