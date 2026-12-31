# Interface: GenerativeMusicEnhancerResultsRenameParams

Arguments for `generative music-enhancer results rename`.

## Properties

### newName

```ts
newName: string;
```

New title. The API renames the generation, so every audio beneath it shares the name.

***

### taskId

```ts
taskId: string;
```

The generation's task id, as `results list` reports it — the first half of every result id under it.
