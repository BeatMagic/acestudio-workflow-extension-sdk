# Interface: TempoAnalyzeParams

Arguments for `tempo analyze`.

## Properties

### clipUuid?

```ts
optional clipUuid?: string;
```

DEPRECATED, and still fully functional — it will not become a no-op. The audio clip to analyze, by UUID (`clip list` reports it). An empty value is refused. Mutually exclusive with `filePath`: exactly one of the two is required. Analyzing a clip a second time is pointless rather than harmful. The detector is local and deterministic and reads the whole source file, so a re-run on unchanged audio answers exactly what the import-time analysis already filed. Read that instead — `clip beat-content` reports the beats and the derived BPM without launching a job. This branch stays because a no-op that reports success would lie to a caller, and because being idempotent makes keeping it cost nothing.

***

### filePath?

```ts
optional filePath?: string;
```

Path of an audio file to analyze where it sits — it is not imported, and nothing in the project changes until `tempo apply-beat-analysis`. An empty value is refused. Mutually exclusive with `clipUuid`: exactly one of the two is required. A file-sourced analysis carries no anchor, so the apply needs one.
