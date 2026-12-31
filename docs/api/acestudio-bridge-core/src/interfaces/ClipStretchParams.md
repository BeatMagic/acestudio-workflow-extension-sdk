# Interface: ClipStretchParams

Arguments for `clip stretch`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

UUID of the target Audio clip.

***

### dryRun?

```ts
optional dryRun?: boolean;
```

`true` to answer what the stretch would do and change nothing.

***

### durSec?

```ts
optional durSec?: number;
```

The length to stretch to, in seconds. The start stays.

***

### durTick?

```ts
optional durTick?: number;
```

The length to stretch to, in ticks from the clip's start. The start stays.

***

### endSec?

```ts
optional endSec?: number;
```

Where the clip should end, in project seconds. The start stays.

***

### endTick?

```ts
optional endTick?: number;
```

Where the clip should end, in project ticks. The start stays.

***

### noOverwrite?

```ts
optional noOverwrite?: boolean;
```

`true` to refuse with `WARP_EDITS_EXIST` when Warp is off and the clip keeps Warp edits the stretch would clear.

***

### onOccupied?

```ts
optional onOccupied?: string;
```

What to do when the result would overlap another clip: `fail` (default) or `cover`.

***

### reset?

```ts
optional reset?: boolean;
```

`true` to go back to the unstretched length. The start stays.

***

### startSec?

```ts
optional startSec?: number;
```

Where the clip should start, in project seconds. The end stays.

***

### startTick?

```ts
optional startTick?: number;
```

Where the clip should start, in project ticks. The end stays.
