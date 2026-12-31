# Interface: VocalpitchVibratoParams

Arguments for `vocalpitch vibrato`.

## Properties

### noteUuids

```ts
noteUuids: string[];
```

UUIDs of the Sing notes to report, from `clip note-content`. All must be in the same clip, and rows come back in the order given. A note storing no vibrato is reported rather than skipped: its row is where the derived end and the fields a write would start from can be read.
