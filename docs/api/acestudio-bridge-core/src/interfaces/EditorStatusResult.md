# Interface: EditorStatusResult

Success payload of `editor status`.

## Properties

### clipIndex?

```ts
optional clipIndex?: number;
```

0-based index of the clip within its track. Present only when the clip is found on a pattern track.

***

### clipName?

```ts
optional clipName?: string;
```

Display name of the current clip. Present only when a clip is loaded.

***

### clipUuid?

```ts
optional clipUuid?: string;
```

UUID (with braces) of the current clip. Present only when a clip is loaded.

***

### defaultArticulation?

```ts
optional defaultArticulation?: string;
```

Display name of the track's default articulation. Every instrument supports the default, so this is one of `supportedArticulations` whenever the track has an instrument mounted — but it is reported even when that list is empty, where no articulation can be written at all. A track left on the default articulation reports its display name, currently "Smart". Present only for Instrument clips.

***

### defaultLanguage?

```ts
optional defaultLanguage?: string;
```

Track default language as an English full name (e.g. Chinese). Present only for Sing clips.

***

### editorType?

```ts
optional editorType?: string;
```

Clip type of the active editor: Sing, Instrument, GenericMidi, Audio, or Chord. Present only when a clip is loaded.

***

### isAvailable

```ts
isAvailable: boolean;
```

Whether the Clip editor has valid content loaded. When false, every clip-context field below is absent.

***

### isVisible

```ts
isVisible: boolean;
```

Whether the Clip editor shows. Docked, true only while the Bottom region is expanded on the Editor: false while it shows Plugins (`ui show-panel fx` switches it there) or is collapsed. Detached, true while it is open in its window, also while that window hides along with the Main window. False, with `placement` absent, before the Main window has built the editors or once it has begun tearing them down. No Operation closes the Clip editor; the user does. Docked, with the Bottom bar's Editor button or Shift+Tab. Detached, by closing its window, which docks it back.

***

### placement?

```ts
optional placement?: "docked" | "detached";
```

Where the Clip editor is (CONTEXT.md **Docked** / **Detached**). Detached is the user's global setting, kept across projects and sessions. No Operation docks or detaches the editor: ask the user. The detach button at the right end of the Clip editor's header detaches it; closing the detached window docks it back, and so does opening a project saved with the editor closed.

***

### region?

```ts
optional region?: string;
```

Which index space `trackIndex` counts in: `arrangement`, `video`, `marker` or `chord`. Position 1 names a different track in each band (ADR 0104), so the index cannot be read without it.

***

### supportedArticulations?

```ts
optional supportedArticulations?: string[];
```

Articulation display names supported by the whole ensemble (the intersection over its instruments) — exactly the vocabulary every articulation argument on this surface accepts, matched case-insensitively. The live source of truth: read it rather than hardcoding names, since the server config can rename one. Empty when the track has no instrument mounted, and then no articulation can be written. Present only for Instrument clips.

***

### supportedLanguages?

```ts
optional supportedLanguages?: string[];
```

Languages supported by the whole choir, as English full names. Present only for Sing clips.

***

### trackIndex?

```ts
optional trackIndex?: number;
```

0-based position of the clip's track in `region` (ADR 0129 §3). Present only when the track is found in the project, and absent together with `region`.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

UUID of the clip's track, in braces — the handle to store, since an index moves when tracks are added or reordered (ADR 0129 §2).
