# Interface: TrackCreateParams

Arguments for `track create`.

## Properties

### index?

```ts
optional index?: number;
```

Zero-based row in the new track's region. In the Arrangement this names a top-level row. A vacant row is filled in place, an occupied row opens space. Mutually exclusive with `into`. Omit both to append at the top level or the end of the pinned band.

***

### into?

```ts
optional into?: string;
```

UUID of a destination Group Track. Append after its last child row.

***

### name?

```ts
optional name?: string;
```

Optional display name. Omit to take the type's default name.

***

### source?

```ts
optional source?: string;
```

Create the track with this sound source already on it, by display name or ref — the same thing `sound-source load`'s `source` accepts. The track type follows from the source, so `type` is not needed alongside it.

***

### type?

```ts
optional type?: string;
```

Track type to create: `sing`, `instrument`, `genericMidi`, `audio`, `group`, `video`, or `marker`, matched case-insensitively. A new Group Track holds one Empty track. Optional when `source` implies the type.
