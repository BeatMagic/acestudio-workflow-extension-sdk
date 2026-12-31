# Interface: AudioPluginListParamsParams

Arguments for `audio-plugin list-params`.

## Properties

### detail?

```ts
optional detail?: boolean;
```

Answer with each parameter's shape instead of its name alone. Still no values: `audio-plugin get-params` is where those come from.

***

### filter?

```ts
optional filter?: string;
```

Keep only parameters whose display name or `paramId` matches. A glob by default — `*` for any run of characters, `?` for one — matched case-insensitively against the whole string, so `*gain*` is the substring form. Omitted means every parameter.

***

### instance?

```ts
optional instance?: string;
```

Instance id of a CHAIN insert, as `fx list` reports it. The project's own: kept across a reorder, save and reopen. The instrument slot is not addressed by id: its results report one, but the reserved `slot` keyword is its one address.

***

### rack?

```ts
optional rack?: "pre";
```

Which master rack a result came from. Present on every master-addressed result and on none of the track ones, so a reader can tell the two apart without inspecting `trackUuid`. Only `pre` occurs — see `Fx.acerpc`.

***

### regex?

```ts
optional regex?: boolean;
```

Read `filter` as a regular expression instead of a glob. Unanchored, so `gain` matches anywhere in the name; case-insensitive like the glob.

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

Track UUID in braces format, or `master` for the master bus. The definitive handle: it works in every region, where an index needs `region` to be read.
