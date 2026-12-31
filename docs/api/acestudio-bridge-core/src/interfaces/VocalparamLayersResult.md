# Interface: VocalparamLayersResult

Success payload of `vocalparam layers`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

The clip the matrix describes.

***

### engineGeneration

```ts
engineGeneration: string;
```

The clip's singer engine generation, which is half of what decides layer availability.

***

### paramCount

```ts
paramCount: number;
```

Number of entries in `params` (convenience field).

***

### params

```ts
params: {
  available: boolean;
  displayName: string;
  layers: {
     access: "read-only" | "read-write";
     layer: "direct" | "baseline" | "user" | "envelope" | "global" | "effective";
     role: string;
     shape: "dense" | "points" | "scalar";
     sparse: boolean;
     valueRange?: {
        max?: number;
        min?: number;
     };
  }[];
  param: string;
  scale?: string;
  unavailableReason?: string;
  valueRange?: {
     max?: number;
     min?: number;
  };
}[];
```

One row per parameter, in panel order: the vocal-control pill's lanes first, then the Advanced fold's parameters. A parameter this generation does not support is present with an empty `layers` list, so the matrix stays a full grid rather than a set a consumer has to diff.

#### available

```ts
available: boolean;
```

False when the parameter cannot be read or written on this clip — either the engine generation has no such parameter, or this surface does not carry it yet. `layers` is then empty and `unavailableReason` says why. True says the parameter exists on this clip, and nothing more. It does not imply a writable layer, or any layer: `layers` names what a write can address, and each entry's `access` says whether a write may land there. Test those, never `available`.

#### displayName

```ts
displayName: string;
```

The parameter's display name, as the vocal-control panel shows it.

#### layers

```ts
layers: {
  access: "read-only" | "read-write";
  layer: "direct" | "baseline" | "user" | "envelope" | "global" | "effective";
  role: string;
  shape: "dense" | "points" | "scalar";
  sparse: boolean;
  valueRange?: {
     max?: number;
     min?: number;
  };
}[];
```

The layers this (generation x parameter) has, merge order first. Empty is a legal answer for an available parameter — see `available`. `effective` is not listed here: `vocalparam read` returns it beside the layers, on parameters where a merge exists (ADR 0155).

#### param

```ts
param: string;
```

The parameter's id in the flat roster: one this tree owns (`energy`, `tension`, `air`, `falsetto`, `formant`), `dynamic` for the merged Dynamic envelope, or a control name the backend publishes for this clip's singer.

#### scale?

```ts
optional scale?: string;
```

Which value space the numbers live in: `model` is SingingMamba's [0,1] model scale, `envelope` is Verse24's envelope space, and `control` is a vocal control's own range (see `valueRange`: [0, 1.25] for a lane, [-1, +1] for `dynamic`). Never conflate them (ADR 0073 §3). `envelope` does not name one neutral value: it is a multiplier around 1.0 on the four parameters that scale, and an offset around 0 on `formant`, which adds. Read `valueRange` rather than assuming 1.0.

#### unavailableReason?

```ts
optional unavailableReason?: string;
```

Present only when `available` is false: why the parameter cannot be used here, in one sentence.

#### valueRange?

```ts
optional valueRange?: {
  max?: number;
  min?: number;
};
```

Inclusive bounds of a legal value, in the scale of whatever declares it — a parameter, or one layer of it where the layer's values are in another space (see `LayerDeclaration.valueRange`, which is what a write to that layer is validated against).

##### valueRange.max?

```ts
optional max?: number;
```

##### valueRange.min?

```ts
optional min?: number;
```

***

### vocalControlRoute

```ts
vocalControlRoute: "dynamic" | "legacy-four-params";
```

Which vocal-control UI the project uses, resolved once at load and immutable for the session. Reported so a consumer can read the roster against it; no Operation changes it — the UI cannot, so this surface must not (ADR 0087's parity premise), and a conversion is lossy in one direction.
