# Interface: TrackListResult

Success payload of `track list`.

## Properties

### contentTrackCount

```ts
contentTrackCount: number;
```

Number of tracks returned at all depths, including ancestor groups.

***

### tracks

```ts
tracks: TrackListResult_TrackListEntry[];
```

The Arrangement tree, followed by the requested Video and Marker regions and the Chord track.
