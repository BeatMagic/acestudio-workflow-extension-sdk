# Interface: TrackListParams

Arguments for `track list`.

## Properties

### includeEmpty?

```ts
optional includeEmpty?: boolean;
```

Include the Chord track when the chord region was requested and holds no clips. Arrangement results always list real tracks at their unfolded row indices.

***

### type?

```ts
optional type?: string[];
```

Track kinds to list. Repeatable. Omit for the arrangement's content tracks, which is what this answers when nothing names a pinned region. Accepts sing, instrument, genericMidi, audio, group, video, marker and chord. Keeps matching tracks and the Group Tracks that contain them.
