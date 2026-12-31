# Interface: EditorOpenParams

Arguments for `editor open`.

## Properties

### focus?

```ts
optional focus?: boolean;
```

Bring Studio and the editor to the front, taking focus from whatever app the user is in. Off by default: the editor opens in Studio without bringing Studio forward, so an agent working beside the user does not pull them out of the app they are typing in (ADR 0179 §3).
