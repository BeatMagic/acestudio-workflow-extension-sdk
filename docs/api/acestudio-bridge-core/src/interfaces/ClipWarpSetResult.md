# Interface: ClipWarpSetResult

Success payload of `clip warp set`.

## Properties

### clips

```ts
clips: {
  changed: boolean;
  clipUuid: string;
  enabled: boolean;
  markerCount: number;
  mode: "general" | "solo" | "speech";
  stretch: number;
}[];
```

One row per clip, in the order given.

#### changed

```ts
changed: boolean;
```

Whether the call changed this clip.

#### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

#### enabled

```ts
enabled: boolean;
```

Whether Warp is now on.

#### markerCount

```ts
markerCount: number;
```

How many Warp markers the clip has now. Turning Warp on for the first time adds the ones that keep the clip sounding as it did.

#### mode

```ts
mode: "general" | "solo" | "speech";
```

How Warp plays a clip's audio, named for the material it suits.

#### stretch

```ts
stretch: number;
```

The whole-clip stretch: 2 = twice as long as the unstretched clip.

***

### updatedCount

```ts
updatedCount: number;
```

How many clips changed. `0` adds no undo entry.
