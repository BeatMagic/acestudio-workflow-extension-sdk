# Interface: GenerativeMusicEnhancerResultsDeleteParams

Arguments for `generative music-enhancer results delete`.

## Properties

### resultId

```ts
resultId: string;
```

The durable result id to delete, `task_id:audio_id`, as the read that listed the audio reports it. The generation it belongs to must sit in the pages read this session: the server deletes by the generation's listing row id, which only a listing carries.
