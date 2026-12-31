# Interface: GenerativeInspireMeParams

Arguments for `generative inspire-me`.

## Properties

### instrumental?

```ts
optional instrumental?: boolean;
```

Generate without vocals. **Idea mode only** — lyrics mode has lyrics to sing, so an instrumental would contradict the request.

***

### lyrics?

```ts
optional lyrics?: string;
```

Lyrics to sing. **Lyrics mode only.**

***

### mode

```ts
mode: "idea" | "lyrics";
```

Which Inspire Me tab a launch is — the panel's two tabs, which decide the request whatever text is filled in.

***

### prompt?

```ts
optional prompt?: string;
```

The brief in `idea` mode; the style in `lyrics` mode.

***

### title?

```ts
optional title?: string;
```

Title for the generated song. **Lyrics mode only** — idea mode derives its own title. Omit for the derived title (the opening of the lyrics, or the style prefixed with "(Instrumental)").
