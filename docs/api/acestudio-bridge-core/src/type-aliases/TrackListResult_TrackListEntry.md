# Type Alias: TrackListResult\_TrackListEntry

```ts
type TrackListResult_TrackListEntry = {
  clipCount?: number;
  folded?: boolean;
  isProtected?: boolean;
  protectedRole?: string;
  region: string;
  soundSourceName?: string;
  trackIndex: number;
  trackName?: string;
  tracks?: TrackListResult_TrackListEntry[];
  trackType: string;
  trackUuid?: string;
};
```

One entry in the `track list` tree.

## Properties

### clipCount?

```ts
optional clipCount?: number;
```

Number of clips on the track. Omitted for a Group Track.

***

### folded?

```ts
optional folded?: boolean;
```

Whether the group hides its descendants in the Arrangement. Group Tracks only.

***

### isProtected?

```ts
optional isProtected?: boolean;
```

Whether this marker track is system-owned and so protected from user delete and rename. **Marker tracks only** — omitted for every other type, which cannot be protected at all, rather than reported false.

***

### protectedRole?

```ts
optional protectedRole?: string;
```

Which system role a protected marker track fills: `sections` or `lyrics`. Stable and locale-independent, unlike `trackName`, which is the localized display string derived from it. Reported because it is the idempotency key `track ensure-system` is addressed by: without it, the only way to learn which marker track holds which role is to call `track ensure-system` again and read back the id, turning an observation into a write-shaped probe. **Protected marker tracks only** — omitted for an ordinary one, which fills no role.

***

### region

```ts
region: string;
```

Which index space `trackIndex` counts in: 'arrangement' (the main track list), 'video', 'marker', or 'chord'. 'chord' holds the one chord track at index 0. It is reported as its own region rather than as an arrangement position because the arrangement does not contain it, and an index read against the wrong space names an unrelated track.

***

### soundSourceName?

```ts
optional soundSourceName?: string;
```

Sound-source name for Sing and Instrument tracks; 'N-member choir'/'N-member ensemble' in choir/ensemble mode; empty for GenericMidi, which carries an external instrument instead. Omitted for the types that can have none: Audio, Group, Video, Marker and Chord.

***

### trackIndex

```ts
trackIndex: number;
```

0-based position, in the index space of `region`. In the Arrangement this is the unfolded row, including gaps for Empty tracks.

***

### trackName?

```ts
optional trackName?: string;
```

Current display name.

***

### tracks?

```ts
optional tracks?: TrackListResult_TrackListEntry[];
```

Direct content children, in Arrangement order, even when folded. Group Tracks only.

***

### trackType

```ts
trackType: string;
```

Sing, Instrument, GenericMidi, Audio, Group, Video, Marker, Chord, or Unsupported: a track a newer version of Studio made, which can be moved, copied and deleted but not edited or rendered. No `type` filter names it.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track UUID in braces format. The definitive handle: it works in every region, where an index needs `region` to be read.
