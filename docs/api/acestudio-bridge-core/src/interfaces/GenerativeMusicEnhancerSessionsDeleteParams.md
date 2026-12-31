# Interface: GenerativeMusicEnhancerSessionsDeleteParams

Arguments for `generative music-enhancer sessions delete`.

## Properties

### taskId

```ts
taskId: string;
```

The session's task id (`analysis_task_id`), as `sessions list` reports it. The session must not be analyzing: the panel offers no delete on such a row.
