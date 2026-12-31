# Interface: AudioPluginSidechainSourcesResult

Success payload of `audio-plugin sidechain sources`.

## Properties

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in.

***

### sourceCount

```ts
sourceCount: number;
```

Number of entries in `sources`.

***

### sources

```ts
sources: {
  accepted: boolean;
  current: boolean;
  name: string;
  refusal?: "ownTrack" | "signalLoop";
  region?: string;
  trackIndex?: number;
  trackUuid: string;
}[];
```

The tracks, accepted and refused alike.

#### accepted

```ts
accepted: boolean;
```

Whether `audio-plugin sidechain set` would take this track as the source.

#### current

```ts
current: boolean;
```

Whether this is the plugin's stored source.

#### name

```ts
name: string;
```

The track's name.

#### refusal?

```ts
optional refusal?: "ownTrack" | "signalLoop";
```

Why a plugin's sidechain will not take a track as its source.

#### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement`, `video`, or `chord` for the Chord track.

#### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position of the track in `region`.

#### trackUuid

```ts
trackUuid: string;
```

Track UUID in braces format: what `sourceTrackUuid` takes.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position of that track in `region`.

***

### trackUuid

```ts
trackUuid: string;
```

UUID of the track the plugin sits on.
