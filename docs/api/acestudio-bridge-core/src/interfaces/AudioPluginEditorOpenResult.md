# Interface: AudioPluginEditorOpenResult

Success payload of `audio-plugin editor open`.

## Properties

### alreadyOpen

```ts
alreadyOpen: boolean;
```

True when the editor was already open — a window on screen, or a built-in's card expanded in the shown Rack — and the call raised or scrolled to it rather than opening it.

***

### instanceId

```ts
instanceId: string;
```

Instance id of the plugin whose editor was opened.

***

### name?

```ts
optional name?: string;
```

The name shown for that plugin.

***

### revealed

```ts
revealed: boolean;
```

True when the call moved the user's view to put the editor on screen (ADR 0152 §3). False when nothing had to move: the editor was already open, or already on the caret's track with the Rack showing it.
