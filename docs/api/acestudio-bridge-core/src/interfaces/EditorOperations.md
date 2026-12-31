# Interface: EditorOperations

The `editor` operations, mirroring the canonical operation tree 1:1.

## Methods

### currentClip()

```ts
currentClip(options?): Promise<EditorCurrentClipResult>;
```

Read which clip is currently open in the Clip editor.

Requires the `editor.read` capability.

#### Parameters

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`EditorCurrentClipResult`](EditorCurrentClipResult.md)\>

***

### open()

```ts
open(params?, options?): Promise<EditorOpenResult>;
```

Show the Clip editor where it is. Docked, expand the Bottom region on the Editor, switching it from Plugins if they show. Detached, open its window. Either way the editor is asked to the front (see `focus`). To have it docked or detached instead, ask the user: no Operation moves it.

Requires the `editor.write` capability.

#### Parameters

##### params?

[`EditorOpenParams`](EditorOpenParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`EditorOpenResult`](EditorOpenResult.md)\>

***

### status()

```ts
status(options?): Promise<EditorStatusResult>;
```

Read whether the Clip editor has a clip loaded, whether it shows, where it is (docked or detached), and the clip it has loaded.

Requires the `editor.read` capability.

#### Parameters

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`EditorStatusResult`](EditorStatusResult.md)\>

***

### tickRange()

```ts
tickRange(options?): Promise<EditorTickRangeResult>;
```

Read the editor's total range, in ticks and in seconds.

Requires the `editor.read` capability.

#### Parameters

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`EditorTickRangeResult`](EditorTickRangeResult.md)\>
