# Interface: GenerativeVocalToMidiParams

Arguments for `generative vocal-to-midi`.

## Properties

### applyPitch?

```ts
optional applyPitch?: boolean;
```

Carry the source's pitch curve onto the transcribed notes, not just their pitches. Off by default, as the dialog's checkbox is on first use. Refused with "notes-only", where the dialog offers no checkbox.

***

### clipUuid

```ts
clipUuid: string;
```

The audio clip to transcribe, by id. Required.

***

### from?

```ts
optional from?: number;
```

Where the transcribed span starts, in ticks. Defaults to the clip's start. A span reaching past either edge of the clip transcribes the part inside it, as the clip menu reads the part its selection covers.

***

### language

```ts
language: 
  | "chinese"
  | "english"
  | "japanese"
  | "spanish"
  | "korean"
  | "french"
  | "italian"
  | "portuguese"
  | "notes-only"
  | "auto-detect";
```

Which language the vocal transcription assumes: the Vocal to MIDI dialog's language list, one for one. Required, with no default: the dialog's initial value is whatever was picked last, which is a default that depends on history and that a remote call must not inherit (ADR 0087 §1). `notes-only` is the dialog's "MIDI only": transcribe pitches and rhythm and attach no lyrics at all. It is the right answer for a non-vocal melody. `auto-detect` is the dialog's "I'm not sure": the service works out the language itself. It runs on `v2` only.

***

### model?

```ts
optional model?: "v1" | "v2";
```

Which transcription model runs: the Vocal to MIDI dialog's "Conversion model". `v1` serves English, Spanish, Chinese, Japanese and `notes-only`; `v2` serves every language. The dialog offers `v1` only for those five.

***

### to?

```ts
optional to?: number;
```

Where the transcribed span ends (exclusive), in ticks. Defaults to the clip's end.

***

### trackUuid?

```ts
optional trackUuid?: string;
```

The Sing track the transcribed notes land on. Omit to insert a new Sing track directly below the source clip's track, as the UI does.
