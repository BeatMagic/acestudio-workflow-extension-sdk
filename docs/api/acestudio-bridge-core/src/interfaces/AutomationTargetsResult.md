# Interface: AutomationTargetsResult

Success payload of `automation targets`.

## Properties

### matchedCount

```ts
matchedCount: number;
```

Number returned after filtering.

***

### targets

```ts
targets: {
  choices?: string[];
  display: string;
  hasLane: boolean;
  kind: "boolean" | "continuous" | "stepped" | "choice";
  max?: number;
  min?: number;
  moduleId: string;
  moduleName: string;
  name: string;
  paramId: string;
  pointCount: number;
  region?: string;
  slot?: string;
  soloHeld: boolean;
  stepCount?: number;
  suspended: boolean;
  trackIndex?: number;
  trackName: string;
  trackUuid: string;
  unit?: string;
  value: number;
}[];
```

#### choices?

```ts
optional choices?: string[];
```

#### display

```ts
display: string;
```

Formatted readout. Switches, insert On/Off included, read 1 as On.

#### hasLane

```ts
hasLane: boolean;
```

True even for a stored lane with no points.

#### kind

```ts
kind: "boolean" | "continuous" | "stepped" | "choice";
```

#### max?

```ts
optional max?: number;
```

#### min?

```ts
optional min?: number;
```

#### moduleId

```ts
moduleId: string;
```

mixer or persistent document plugin UUID.

#### moduleName

```ts
moduleName: string;
```

#### name

```ts
name: string;
```

#### paramId

```ts
paramId: string;
```

Opaque key within this module.

#### pointCount

```ts
pointCount: number;
```

#### region?

```ts
optional region?: string;
```

#### slot?

```ts
optional slot?: string;
```

Current insert position or instrument.

#### soloHeld

```ts
soloHeld: boolean;
```

Solo temporarily holds an enabled Mute lane with points.

#### stepCount?

```ts
optional stepCount?: number;
```

#### suspended

```ts
suspended: boolean;
```

#### trackIndex?

```ts
optional trackIndex?: number;
```

#### trackName

```ts
trackName: string;
```

#### trackUuid

```ts
trackUuid: string;
```

Persistent Track UUID or master. The Master has no index or region.

#### unit?

```ts
optional unit?: string;
```

Unit of the displayed setting. Plugin bounds describe normalized travel.

#### value

```ts
value: number;
```

Current control value in Mixer units or normalized plugin travel.

***

### totalCount

```ts
totalCount: number;
```

Controls in the addressed modules before filtering.
