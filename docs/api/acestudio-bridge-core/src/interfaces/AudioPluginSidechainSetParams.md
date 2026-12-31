# Interface: AudioPluginSidechainSetParams

Arguments for `audio-plugin sidechain set`.

## Properties

### clearSource?

```ts
optional clearSource?: boolean;
```

True clears the source, so nothing feeds the sidechain. Mutually exclusive with the source fields; false is the same as leaving it out.

***

### enabled?

```ts
optional enabled?: boolean;
```

Switch the sidechain in or out. Switching it in when the stored source would now close a signal loop switches it in and clears the source, in the same undo step.

***

### gainDb?

```ts
optional gainDb?: number;
```

Level of the sidechain signal in dB, at most +24. -120 and below are the off, stored as silence. Above +24, or not a number, is `INVALID_ARG`: the level is never clamped.

***

### instance?

```ts
optional instance?: string;
```

Instance id of a CHAIN insert, as `fx list` reports it. The project's own: kept across a reorder, save and reopen. The instrument slot is not addressed by id: its results report one, but the reserved `slot` keyword is its one address.

***

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement` (the default), `video` or `marker`. The regions are isolated index spaces, so an index read against the wrong one names an unrelated track. Ignored beside `trackUuid`, which needs no region.

***

### slot?

```ts
optional slot?: string;
```

Which slot: a 0-based chain position as a decimal string, or the reserved word `instrument` naming a MIDI track's instrument slot. Mutually exclusive with `instance`. The `fx` presentations refuse the keyword — the instrument slot is not a chain insert.

***

### sourceRegion?

```ts
optional sourceRegion?: string;
```

Which index space `sourceTrackIndex` counts in: `arrangement` (the default), `video`, `marker` or `chord`. Ignored beside `sourceTrackUuid`.

***

### sourceTrackIndex?

```ts
optional sourceTrackIndex?: number;
```

The track to feed the sidechain from, by its 0-based position in `sourceRegion`. Mutually exclusive with `sourceTrackUuid`.

***

### sourceTrackUuid?

```ts
optional sourceTrackUuid?: string;
```

The track to feed the sidechain from, by UUID. Refused: the plugin's own track, a track that would close a signal loop, and a track that carries no signal (a Marker or Empty track). `audio-plugin sidechain sources` lists which tracks are taken.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position in `region`. Mutually exclusive with `trackUuid`.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track UUID in braces format. The master is refused: its chain offers no sidechain.
