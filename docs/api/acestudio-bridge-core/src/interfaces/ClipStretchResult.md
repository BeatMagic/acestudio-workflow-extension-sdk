# Interface: ClipStretchResult

Success payload of `clip stretch`.

## Properties

### changed

```ts
changed: boolean;
```

Whether the clip changed, or would change in a preview. `false` adds no undo entry.

***

### clipUuid

```ts
clipUuid: string;
```

UUID of the clip, with braces.

***

### dryRun

```ts
dryRun: boolean;
```

Whether this was a preview.

***

### previousStretch

```ts
previousStretch: number;
```

The whole-clip stretch before the call: 2 = twice as long as the unstretched clip, 0.5 = half as long.

***

### span

```ts
span: {
  endMusical?: string;
  endSec: number;
  endTick: number;
  startMusical?: string;
  startSec: number;
  startTick: number;
};
```

Where a clip's visible region sits on the project timeline.

#### endMusical?

```ts
optional endMusical?: string;
```

End as `bar.beat.tick`, counting bars and beats from 1.

#### endSec

```ts
endSec: number;
```

End, in seconds from the project start.

#### endTick

```ts
endTick: number;
```

End, in fractional ticks from the project start.

#### startMusical?

```ts
optional startMusical?: string;
```

Start as `bar.beat.tick`, counting bars and beats from 1.

#### startSec

```ts
startSec: number;
```

Start, in seconds from the project start.

#### startTick

```ts
startTick: number;
```

Start, in fractional ticks from the project start.

***

### stretch

```ts
stretch: number;
```

The whole-clip stretch now: 2 = twice as long as the unstretched clip, 0.5 = half as long.

***

### warnings?

```ts
optional warnings?: {
  code: string;
  hint?: string;
  message: string;
}[];
```

`WARP_EDITS_REPLACED` when Warp was off and the stretch cleared the Warp edits the clip had kept. Absent otherwise.

#### code

```ts
code: string;
```

SCREAMING_SNAKE_CASE identifier, registered in the CLI's `error-codes` topic beside the error codes.

#### hint?

```ts
optional hint?: string;
```

What to do about it if it was not intended. Absent where the message leaves nothing to act on.

#### message

```ts
message: string;
```

What happened, composed at the warning site.
