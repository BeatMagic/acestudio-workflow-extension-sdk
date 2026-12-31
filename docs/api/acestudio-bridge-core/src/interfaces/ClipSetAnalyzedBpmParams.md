# Interface: ClipSetAnalyzedBpmParams

Arguments for `clip set-analyzed-bpm`.

## Properties

### bpm?

```ts
optional bpm?: number;
```

The BPM to show, 10 to 360.

***

### clear?

```ts
optional clear?: boolean;
```

`true` to remove the BPM from the clip.

***

### clipUuid

```ts
clipUuid: string;
```

UUID of the target Audio clip.

***

### fromBeats?

```ts
optional fromBeats?: boolean;
```

`true` to work the BPM out from the beats `clip beat-content` reports, as the Audio Editor's Analyze Tempo does. The clip needs beats: `tempo analyze` finds them.
