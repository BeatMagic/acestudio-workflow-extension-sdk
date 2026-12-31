# Interface: ClipSyncToProjectParams

Arguments for `clip sync-to-project`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the target Audio clip. It needs downbeats: `clip beat-content` reports them, `tempo analyze` finds them.

***

### dryRun?

```ts
optional dryRun?: boolean;
```

`true` to answer what the sync would do and change nothing.

***

### noOverwrite?

```ts
optional noOverwrite?: boolean;
```

`true` to refuse with `WARP_EDITS_EXIST` when the clip has Warp edits the sync would replace.
