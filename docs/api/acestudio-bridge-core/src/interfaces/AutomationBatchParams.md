# Interface: AutomationBatchParams

Arguments for `automation batch`.

## Properties

### dryRun?

```ts
optional dryRun?: boolean;
```

Preview all edits without changing playback, model or history. This also previews set-point, remove-point and re-enable, which have no standalone preview.

***

### edits

```ts
edits: {
  clear?: {
     dryRun?: boolean;
     endSec?: number;
     endTick?: number;
     moduleId?: string;
     param: string;
     region?: string;
     slot?: string;
     startSec?: number;
     startTick?: number;
     trackIndex?: number;
     trackUuid?: string;
     wholeLane?: boolean;
  };
  copy?: {
     dryRun?: boolean;
     endSec?: number;
     endTick?: number;
     moduleId?: string;
     param: string;
     posSec?: number;
     posTick?: number;
     region?: string;
     slot?: string;
     sourceModuleId?: string;
     sourceParam: string;
     sourceRegion?: string;
     sourceSlot?: string;
     sourceTrackIndex?: number;
     sourceTrackUuid?: string;
     startSec?: number;
     startTick?: number;
     trackIndex?: number;
     trackUuid?: string;
  };
  fingerprint?: Fingerprint;
  kind:   | "set-point"
     | "remove-point"
     | "write"
     | "ramp"
     | "offset"
     | "copy"
     | "clear"
     | "re-enable";
  offset?: {
     by: number;
     dryRun?: boolean;
     endSec?: number;
     endTick?: number;
     limitPolicy?: "clamp" | "constrain" | "error";
     moduleId?: string;
     param: string;
     region?: string;
     slot?: string;
     startSec?: number;
     startTick?: number;
     trackIndex?: number;
     trackUuid?: string;
     wholeLane?: boolean;
  };
  ramp?: {
     bend?: number;
     bounded?: boolean;
     dryRun?: boolean;
     endSec?: number;
     endTick?: number;
     endValue: number;
     moduleId?: string;
     param: string;
     region?: string;
     slot?: string;
     startSec?: number;
     startTick?: number;
     startValue?: number;
     trackIndex?: number;
     trackUuid?: string;
  };
  reEnable?: {
     moduleId?: string;
     param: string;
     region?: string;
     slot?: string;
     trackIndex?: number;
     trackUuid?: string;
  };
  removePoint?: {
     moduleId?: string;
     param: string;
     posSec?: number;
     posTick?: number;
     region?: string;
     slot?: string;
     trackIndex?: number;
     trackUuid?: string;
  };
  setPoint?: {
     bend?: number;
     display?: string;
     moduleId?: string;
     param: string;
     posSec?: number;
     posTick?: number;
     region?: string;
     slot?: string;
     trackIndex?: number;
     trackUuid?: string;
     value?: number;
  };
  write?: {
     dryRun?: boolean;
     from?: {
        coverage: "lane" | "range";
        endTick?: number;
        fingerprint: Fingerprint;
        interpolation: "curve" | "hold";
        moduleId: string;
        paramId: string;
        points: {
           bend: number;
           pos: number;
           value: number;
        }[];
        startTick?: number;
        trackUuid: string;
     };
     interpolation?: "curve" | "hold";
     moduleId?: string;
     param?: string;
     points?: {
        bend?: number;
        pos: number;
        value: number;
     }[];
     region?: string;
     replace?: "lane" | "span";
     slot?: string;
     trackIndex?: number;
     trackUuid?: string;
  };
}[];
```

Changes are planned in order and published together. Place fingerprints on individual edits beside kind. A single batch-wide token is invalid.

#### clear?

```ts
optional clear?: {
  dryRun?: boolean;
  endSec?: number;
  endTick?: number;
  moduleId?: string;
  param: string;
  region?: string;
  slot?: string;
  startSec?: number;
  startTick?: number;
  trackIndex?: number;
  trackUuid?: string;
  wholeLane?: boolean;
};
```

##### clear.dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

##### clear.endSec?

```ts
optional endSec?: number;
```

##### clear.endTick?

```ts
optional endTick?: number;
```

##### clear.moduleId?

```ts
optional moduleId?: string;
```

##### clear.param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

##### clear.region?

```ts
optional region?: string;
```

##### clear.slot?

```ts
optional slot?: string;
```

##### clear.startSec?

```ts
optional startSec?: number;
```

##### clear.startTick?

```ts
optional startTick?: number;
```

Supply both boundaries as in ReadParams (nonnegative, end after start, ticks win over seconds).

##### clear.trackIndex?

```ts
optional trackIndex?: number;
```

##### clear.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

##### clear.wholeLane?

```ts
optional wholeLane?: boolean;
```

Clear all points. Otherwise supply both inclusive range boundaries.

#### copy?

```ts
optional copy?: {
  dryRun?: boolean;
  endSec?: number;
  endTick?: number;
  moduleId?: string;
  param: string;
  posSec?: number;
  posTick?: number;
  region?: string;
  slot?: string;
  sourceModuleId?: string;
  sourceParam: string;
  sourceRegion?: string;
  sourceSlot?: string;
  sourceTrackIndex?: number;
  sourceTrackUuid?: string;
  startSec?: number;
  startTick?: number;
  trackIndex?: number;
  trackUuid?: string;
};
```

##### copy.dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

##### copy.endSec?

```ts
optional endSec?: number;
```

##### copy.endTick?

```ts
optional endTick?: number;
```

##### copy.moduleId?

```ts
optional moduleId?: string;
```

##### copy.param

```ts
param: string;
```

Opaque destination key returned by targets or list.

##### copy.posSec?

```ts
optional posSec?: number;
```

##### copy.posTick?

```ts
optional posTick?: number;
```

Destination start in project time. Required nonnegative project position in ticks or seconds. posTick overrides posSec.

##### copy.region?

```ts
optional region?: string;
```

##### copy.slot?

```ts
optional slot?: string;
```

##### copy.sourceModuleId?

```ts
optional sourceModuleId?: string;
```

##### copy.sourceParam

```ts
sourceParam: string;
```

Opaque source key returned by targets or list.

##### copy.sourceRegion?

```ts
optional sourceRegion?: string;
```

##### copy.sourceSlot?

```ts
optional sourceSlot?: string;
```

##### copy.sourceTrackIndex?

```ts
optional sourceTrackIndex?: number;
```

##### copy.sourceTrackUuid?

```ts
optional sourceTrackUuid?: string;
```

Source address as in ReadParams. The source lane must contain points.

##### copy.startSec?

```ts
optional startSec?: number;
```

##### copy.startTick?

```ts
optional startTick?: number;
```

Source span in project time. The receipt returns these boundaries as sourceStartTick and sourceEndTick because startTick and endTick there describe the destination. Supply both boundaries as in ReadParams (nonnegative, end after start, ticks win over seconds).

##### copy.trackIndex?

```ts
optional trackIndex?: number;
```

##### copy.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

#### fingerprint?

```ts
optional fingerprint?: Fingerprint;
```

Guard the destination against its pre-batch state. A mismatch fails the whole batch with STALE_WRITE.

#### kind

```ts
kind: 
  | "set-point"
  | "remove-point"
  | "write"
  | "ramp"
  | "offset"
  | "copy"
  | "clear"
  | "re-enable";
```

#### offset?

```ts
optional offset?: {
  by: number;
  dryRun?: boolean;
  endSec?: number;
  endTick?: number;
  limitPolicy?: "clamp" | "constrain" | "error";
  moduleId?: string;
  param: string;
  region?: string;
  slot?: string;
  startSec?: number;
  startTick?: number;
  trackIndex?: number;
  trackUuid?: string;
  wholeLane?: boolean;
};
```

##### offset.by

```ts
by: number;
```

Signed delta in Mixer units or normalized plugin travel.

##### offset.dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

##### offset.endSec?

```ts
optional endSec?: number;
```

##### offset.endTick?

```ts
optional endTick?: number;
```

##### offset.limitPolicy?

```ts
optional limitPolicy?: "clamp" | "constrain" | "error";
```

Defaults to clamp. Use constrain for a uniform delta or error to refuse clipping.

##### offset.moduleId?

```ts
optional moduleId?: string;
```

##### offset.param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

##### offset.region?

```ts
optional region?: string;
```

##### offset.slot?

```ts
optional slot?: string;
```

##### offset.startSec?

```ts
optional startSec?: number;
```

##### offset.startTick?

```ts
optional startTick?: number;
```

Supply both boundaries as in ReadParams (nonnegative, end after start, ticks win over seconds).

##### offset.trackIndex?

```ts
optional trackIndex?: number;
```

##### offset.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

##### offset.wholeLane?

```ts
optional wholeLane?: boolean;
```

Supply either wholeLane or both range boundaries.

#### ramp?

```ts
optional ramp?: {
  bend?: number;
  bounded?: boolean;
  dryRun?: boolean;
  endSec?: number;
  endTick?: number;
  endValue: number;
  moduleId?: string;
  param: string;
  region?: string;
  slot?: string;
  startSec?: number;
  startTick?: number;
  startValue?: number;
  trackIndex?: number;
  trackUuid?: string;
};
```

##### ramp.bend?

```ts
optional bend?: number;
```

Outgoing curvature as in Point.bend. Defaults to zero.

##### ramp.bounded?

```ts
optional bounded?: boolean;
```

Resume the original curve at the end and keep the preceding curve intact.

##### ramp.dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

##### ramp.endSec?

```ts
optional endSec?: number;
```

##### ramp.endTick?

```ts
optional endTick?: number;
```

##### ramp.endValue

```ts
endValue: number;
```

Destination in lane units, including -70 dB for silence on Mixer Volume.

##### ramp.moduleId?

```ts
optional moduleId?: string;
```

##### ramp.param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

##### ramp.region?

```ts
optional region?: string;
```

##### ramp.slot?

```ts
optional slot?: string;
```

##### ramp.startSec?

```ts
optional startSec?: number;
```

##### ramp.startTick?

```ts
optional startTick?: number;
```

Supply both boundaries as in ReadParams (nonnegative, end after start, ticks win over seconds).

##### ramp.startValue?

```ts
optional startValue?: number;
```

Omit to start at the curve value or the current control on an empty lane.

##### ramp.trackIndex?

```ts
optional trackIndex?: number;
```

##### ramp.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

#### reEnable?

```ts
optional reEnable?: {
  moduleId?: string;
  param: string;
  region?: string;
  slot?: string;
  trackIndex?: number;
  trackUuid?: string;
};
```

##### reEnable.moduleId?

```ts
optional moduleId?: string;
```

##### reEnable.param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

##### reEnable.region?

```ts
optional region?: string;
```

##### reEnable.slot?

```ts
optional slot?: string;
```

##### reEnable.trackIndex?

```ts
optional trackIndex?: number;
```

##### reEnable.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

#### removePoint?

```ts
optional removePoint?: {
  moduleId?: string;
  param: string;
  posSec?: number;
  posTick?: number;
  region?: string;
  slot?: string;
  trackIndex?: number;
  trackUuid?: string;
};
```

##### removePoint.moduleId?

```ts
optional moduleId?: string;
```

##### removePoint.param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

##### removePoint.posSec?

```ts
optional posSec?: number;
```

##### removePoint.posTick?

```ts
optional posTick?: number;
```

Required nonnegative project position in ticks or seconds. posTick overrides posSec.

##### removePoint.region?

```ts
optional region?: string;
```

##### removePoint.slot?

```ts
optional slot?: string;
```

##### removePoint.trackIndex?

```ts
optional trackIndex?: number;
```

##### removePoint.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

#### setPoint?

```ts
optional setPoint?: {
  bend?: number;
  display?: string;
  moduleId?: string;
  param: string;
  posSec?: number;
  posTick?: number;
  region?: string;
  slot?: string;
  trackIndex?: number;
  trackUuid?: string;
  value?: number;
};
```

##### setPoint.bend?

```ts
optional bend?: number;
```

Outgoing curvature as in Point.bend. Omit to keep an existing bend or start a new point at zero.

##### setPoint.display?

```ts
optional display?: string;
```

##### setPoint.moduleId?

```ts
optional moduleId?: string;
```

##### setPoint.param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

##### setPoint.posSec?

```ts
optional posSec?: number;
```

##### setPoint.posTick?

```ts
optional posTick?: number;
```

Required nonnegative project position in ticks or seconds. posTick overrides posSec.

##### setPoint.region?

```ts
optional region?: string;
```

##### setPoint.slot?

```ts
optional slot?: string;
```

##### setPoint.trackIndex?

```ts
optional trackIndex?: number;
```

##### setPoint.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.

##### setPoint.value?

```ts
optional value?: number;
```

Supply either a numeric value or hosted plugin display text.

#### write?

```ts
optional write?: {
  dryRun?: boolean;
  from?: {
     coverage: "lane" | "range";
     endTick?: number;
     fingerprint: Fingerprint;
     interpolation: "curve" | "hold";
     moduleId: string;
     paramId: string;
     points: {
        bend: number;
        pos: number;
        value: number;
     }[];
     startTick?: number;
     trackUuid: string;
  };
  interpolation?: "curve" | "hold";
  moduleId?: string;
  param?: string;
  points?: {
     bend?: number;
     pos: number;
     value: number;
  }[];
  region?: string;
  replace?: "lane" | "span";
  slot?: string;
  trackIndex?: number;
  trackUuid?: string;
};
```

##### write.dryRun?

```ts
optional dryRun?: boolean;
```

Preview without changing playback, model or history. In a batch omit this field and use BatchParams.dryRun.

##### write.from?

```ts
optional from?: {
  coverage: "lane" | "range";
  endTick?: number;
  fingerprint: Fingerprint;
  interpolation: "curve" | "hold";
  moduleId: string;
  paramId: string;
  points: {
     bend: number;
     pos: number;
     value: number;
  }[];
  startTick?: number;
  trackUuid: string;
};
```

The authored fields of an automation read result. Display labels, slot positions, cached counts and suspension are informational only. For range coverage, use span replacement and keep every point within the original inclusive startTick and endTick boundaries.

##### write.from.coverage

```ts
coverage: "lane" | "range";
```

##### write.from.endTick?

```ts
optional endTick?: number;
```

##### write.from.fingerprint

```ts
fingerprint: Fingerprint;
```

Original whole-lane content token checked automatically by write.

##### write.from.interpolation

```ts
interpolation: "curve" | "hold";
```

##### write.from.moduleId

```ts
moduleId: string;
```

##### write.from.paramId

```ts
paramId: string;
```

##### write.from.points

```ts
points: {
  bend: number;
  pos: number;
  value: number;
}[];
```

##### write.from.startTick?

```ts
optional startTick?: number;
```

##### write.from.trackUuid

```ts
trackUuid: string;
```

##### write.interpolation?

```ts
optional interpolation?: "curve" | "hold";
```

Omit to preserve interpolation. Changing a populated lane requires replace lane. Curve is unavailable on controls that require hold, including Mute and insert On/Off.

##### write.moduleId?

```ts
optional moduleId?: string;
```

##### write.param?

```ts
optional param?: string;
```

Required with points. Use the opaque key from targets or list.

##### write.points?

```ts
optional points?: {
  bend?: number;
  pos: number;
  value: number;
}[];
```

Nonempty, finite, nonnegative and nondecreasing positions. At most two points per tick (incoming then outgoing). Respect control bounds and discrete steps. Span requires distinct first and last ticks. Use lane for a single point.

##### write.region?

```ts
optional region?: string;
```

##### write.replace?

```ts
optional replace?: "lane" | "span";
```

Default span preserves the surrounding curve. Only lane replaces every point.

##### write.slot?

```ts
optional slot?: string;
```

##### write.trackIndex?

```ts
optional trackIndex?: number;
```

##### write.trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.
