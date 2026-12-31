# Interface: AudioPluginSetParams

Arguments for `audio-plugin set`.

## Properties

### bypassed?

```ts
optional bypassed?: boolean;
```

Deprecated FX insert compatibility field. On enabled inserts, use `on` with the inverse value. This field can also write a disabled insert's stored switch. `on` and `bypassed` are mutually exclusive.

***

### enabled?

```ts
optional enabled?: boolean;
```

Enable or disable the plugin. A disabled plugin keeps its state and leaves latency compensation.

***

### instance?

```ts
optional instance?: string;
```

Instance id of a CHAIN insert, as `fx list` reports it. The project's own: kept across a reorder, save and reopen. The instrument slot is not addressed by id: its results report one, but the reserved `slot` keyword is its one address.

***

### name?

```ts
optional name?: string;
```

Rename the plugin. An empty string clears the rename, so the plugin's own display name shows again.

***

### on?

```ts
optional on?: boolean;
```

FX insert On/Off. Off passes dry audio with latency compensated. The insert must be enabled. Use `enabled` for the instrument slot.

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
