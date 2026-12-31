# Interface: UiShowWindowParams

Arguments for `ui show-window`.

## Properties

### focus?

```ts
optional focus?: boolean;
```

Bring Studio and the window to the front, taking focus from whatever app the user is in. Off by default: the window appears in Studio without bringing Studio forward, so an agent working beside the user does not pull them out of the app they are typing in (ADR 0179 §3).

***

### window

```ts
window: "video-monitor";
```

The tool windows `ui show-window` / `ui hide-window` take one of.
