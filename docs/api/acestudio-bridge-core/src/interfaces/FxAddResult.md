# Interface: FxAddResult

Success payload of `fx add`.

## Properties

### insert

```ts
insert: {
  bypassed: boolean;
  editorState?: {
     open: boolean;
     parked: boolean;
  };
  enabled: boolean;
  format?: "native" | "vst3" | "vst2" | "au";
  hasEditor?: boolean;
  instanceId: string;
  missing: boolean;
  name: string;
  on: boolean;
  presetName?: string;
  sidechain?: {
     editable: boolean;
     enabled: boolean;
     gainDb: number;
     source?: {
        name: string;
        region?: string;
        trackIndex?: number;
        trackUuid: string;
     };
  };
  slot: number;
  typeId: string;
  vendor?: string;
};
```

One insert as every chain-shaped read and write reports it — `fx` results and the `audio-plugin slots` listing alike.

#### bypassed

```ts
bypassed: boolean;
```

Deprecated FX insert compatibility field. The inverse of `on`.

#### editorState?

```ts
optional editorState?: {
  open: boolean;
  parked: boolean;
};
```

Where a mount left one plugin's editor, as the mount verbs — `fx add`, `fx insert-chain`, `fx apply-chain` — report it per plugin they mounted (ADR 0152 §5). The pair is `audio-plugin editor info`'s `open` / `parked` with the same meanings, read at the moment the mount completes.

##### editorState.open

```ts
open: boolean;
```

True when the mount left the editor on screen: an external plugin's window coming up on the caret's chain, or a built-in's body expanded in the Plugins Rack showing its chain. False for a missing or ghost plugin, which has nothing behind it to show.

##### editorState.parked

```ts
parked: boolean;
```

True when the mount left the editor PARKED: an external plugin whose track now remembers it open while the caret is on another track, so nothing is on screen for it and `audio-plugin editor open` is what shows it (ADR 0152 §2). Never true for a built-in's inline body — only a window parks.

#### enabled

```ts
enabled: boolean;
```

Whether the insert participates in the signal path and latency compensation.

#### format?

```ts
optional format?: "native" | "vst3" | "vst2" | "au";
```

The plugin formats an entry can be in. `native` is ACE's own built-in effect set; which of the others exist depends on the platform (no AU on Windows). An external instrument is always one of the third-party formats.

#### hasEditor?

```ts
optional hasEditor?: boolean;
```

True for a loaded third-party plugin — not a built-in, not missing, not a ghost. The `fx` editor pair is not gated on this: a missing plugin reads false here and its window still opens, on the install page.

#### instanceId

```ts
instanceId: string;
```

Instance id addressing this entry. The project's own: kept across a reorder, save and reopen.

#### missing

```ts
missing: boolean;
```

True when the project names a plugin this machine cannot load. The slot is kept so it survives until the plugin is installed; its parameters cannot be read or written.

#### name

```ts
name: string;
```

The name shown for this insert: the user's rename when it has one, otherwise the plugin's own display name.

#### on

```ts
on: boolean;
```

The insert's On/Off switch. Off passes dry audio with latency compensated. When the insert is disabled, this reports its retained switch state.

#### presetName?

```ts
optional presetName?: string;
```

Name of the last-applied library preset, absent for none.

#### sidechain?

```ts
optional sidechain?: {
  editable: boolean;
  enabled: boolean;
  gainDb: number;
  source?: {
     name: string;
     region?: string;
     trackIndex?: number;
     trackUuid: string;
  };
};
```

A plugin's sidechain: what feeds the plugin's sidechain input, whether it is switched in, and how loud. The signal is always the source track's post-fader output.

##### sidechain.editable

```ts
editable: boolean;
```

False for a missing plugin: its stored sidechain stays readable and is kept for when the plugin is installed, and every write is refused.

##### sidechain.enabled

```ts
enabled: boolean;
```

Whether the sidechain is switched in. Switched out, the plugin keeps its source and gain, and hears nothing on its sidechain input.

##### sidechain.gainDb

```ts
gainDb: number;
```

Level of the sidechain signal in dB, from -120 to +24. -120 is the floor and means off: silence, not a very quiet signal. A stored level outside the range reads as the nearer end.

##### sidechain.source?

```ts
optional source?: {
  name: string;
  region?: string;
  trackIndex?: number;
  trackUuid: string;
};
```

The track a plugin's sidechain is fed from, in both identities a track has on this surface (ADR 0129).

##### sidechain.source.name

```ts
name: string;
```

The track's name.

##### sidechain.source.region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement`, `video`, or `chord` for the Chord track.

##### sidechain.source.trackIndex?

```ts
optional trackIndex?: number;
```

0-based position of the track in `region`. Absent with `region` when the project cannot place the track.

##### sidechain.source.trackUuid

```ts
trackUuid: string;
```

Track UUID in braces format: the handle `sourceTrackUuid` takes back.

#### slot

```ts
slot: number;
```

0-based position in the chain. An integer, and deliberately so: the instrument slot is never numbered among these, so a caller walking positions can only ever name a chain insert (ADR 0144 §2).

#### typeId

```ts
typeId: string;
```

Which effect this is, in the `audio-plugin list-available` namespace.

#### vendor?

```ts
optional vendor?: string;
```

Plugin vendor.

***

### insertCount

```ts
insertCount: number;
```

How many inserts the chain holds afterwards.

***

### rack?

```ts
optional rack?: "pre";
```

Which master rack a result came from. Present on every master-addressed result and on none of the track ones, so a reader can tell the two apart without inspecting `trackUuid`. Only `pre` occurs — see `Fx.acerpc`.

***

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement`, `video` or `marker`. Absent for the master alongside `trackIndex`, and present with it everywhere else (ADR 0129 §2). A chain hangs off every track type, video included, and a pinned band counts its own index space (ADR 0104) — so this is what stops a caller reading a video track's region-local index as an arrangement position and acting on an unrelated track.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position of the addressed track in `region`; absent for the master. Carried beside `trackUuid` because the index is the only track identity the UI shows a person — the uuid is the stable handle, this is the name a caller can put in front of a user.

***

### trackUuid

```ts
trackUuid: string;
```

UUID of the addressed track, or `master`.
