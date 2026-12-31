# Interface: GenerativeMusicEnhancerSessionsListParams

Arguments for `generative music-enhancer sessions list`.

## Properties

### page?

```ts
optional page?: number;
```

1-based page. Default 1, the newest sessions.

***

### pageSize?

```ts
optional pageSize?: number;
```

Rows per page, 1..50. Default 10, the history reads' page size — the Sessions panel pages at its own size, not this one.

***

### refresh?

```ts
optional refresh?: boolean;
```

Drop the cached window and re-read from the server. Off by default; pass it to see a session that landed after the last read.
