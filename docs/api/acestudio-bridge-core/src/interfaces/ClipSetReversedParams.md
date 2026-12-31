# Interface: ClipSetReversedParams

Arguments for `clip set-reversed`.

## Properties

### clipUuids

```ts
clipUuids: string[];
```

UUIDs of the target Audio clips. All of them change or none does.

***

### reversed

```ts
reversed: boolean;
```

`true` to play the clips backwards, `false` to play them forwards. The state to end in, so sending it twice does not flip a clip back.
