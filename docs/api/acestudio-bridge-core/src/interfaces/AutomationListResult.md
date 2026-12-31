# Interface: AutomationListResult

Success payload of `automation list`.

## Properties

### laneCount

```ts
laneCount: number;
```

***

### lanes

```ts
lanes: {
  available: boolean;
  endSec?: number;
  endTick?: number;
  moduleId: string;
  moduleName: string;
  name: string;
  nativeUnit: "tick";
  paramId: string;
  pointCount: number;
  region?: string;
  slot?: string;
  soloHeld: boolean;
  startSec?: number;
  startTick?: number;
  suspended: boolean;
  trackIndex?: number;
  trackName: string;
  trackUuid: string;
}[];
```

#### available

```ts
available: boolean;
```

#### endSec?

```ts
optional endSec?: number;
```

#### endTick?

```ts
optional endTick?: number;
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

#### nativeUnit

```ts
nativeUnit: "tick";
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

#### startSec?

```ts
optional startSec?: number;
```

#### startTick?

```ts
optional startTick?: number;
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
