# Interface: ClipWarpSetParams

Arguments for `clip warp set`.

## Properties

### clipUuids

```ts
clipUuids: string[];
```

UUIDs of the target Audio clips. All of them change or none does.

***

### enabled?

```ts
optional enabled?: boolean;
```

`true` to turn Warp on, `false` to turn it off. Off keeps the markers, the stretch and the mode for the next time it is on.

***

### mode?

```ts
optional mode?: "general" | "solo" | "speech";
```

How Warp plays a clip's audio, named for the material it suits.
