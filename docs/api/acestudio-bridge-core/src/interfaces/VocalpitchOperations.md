# Interface: VocalpitchOperations

The `vocalpitch` operations, mirroring the canonical operation tree 1:1.

## Methods

### carbonCopy()

```ts
carbonCopy(params, options?): Promise<VocalpitchCarbonCopyResult>;
```

Carbon-copy the AI Pitch over a clip-local tick span into the drawn curve — the Fixed Brush's write, and only that.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchCarbonCopyParams`](VocalpitchCarbonCopyParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchCarbonCopyResult`](VocalpitchCarbonCopyResult.md)\>

***

### erase()

```ts
erase(params, options?): Promise<VocalpitchEraseResult>;
```

Erase the drawn pitch over a clip-local tick span.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchEraseParams`](VocalpitchEraseParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchEraseResult`](VocalpitchEraseResult.md)\>

***

### modulate()

```ts
modulate(params, options?): Promise<VocalpitchModulateResult>;
```

Carbon-copy the span, then scale the drawn curve's excursions over it — the Modulation tool's gesture.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchModulateParams`](VocalpitchModulateParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchModulateResult`](VocalpitchModulateResult.md)\>

***

### read()

```ts
read(params, options?): Promise<VocalpitchReadResult>;
```

Read one level of a clip's pitch pipeline, with the voicing that belongs to it.

Requires the `vocalparam.read` capability.

#### Parameters

##### params

[`VocalpitchReadParams`](VocalpitchReadParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`VocalpitchReadResult`](VocalpitchReadResult.md)\>

***

### removeVibrato()

```ts
removeVibrato(params, options?): Promise<VocalpitchRemoveVibratoResult>;
```

Take the vibrato off notes, addressed by note id. Idempotent.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchRemoveVibratoParams`](VocalpitchRemoveVibratoParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchRemoveVibratoResult`](VocalpitchRemoveVibratoResult.md)\>

***

### setVibrato()

```ts
setVibrato(params, options?): Promise<VocalpitchSetVibratoResult>;
```

Create or adjust a note's vibrato, addressed by note id.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchSetVibratoParams`](VocalpitchSetVibratoParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchSetVibratoResult`](VocalpitchSetVibratoResult.md)\>

***

### setVoicing()

```ts
setVoicing(params, options?): Promise<VocalpitchSetVoicingResult>;
```

Pin a voicing mode over a clip-local tick span, or erase what is pinned.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchSetVoicingParams`](VocalpitchSetVoicingParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchSetVoicingResult`](VocalpitchSetVoicingResult.md)\>

***

### vibrato()

```ts
vibrato(params, options?): Promise<VocalpitchVibratoResult>;
```

Report the vibrato on each named note, with the derived end its `startPos` is bounded by.

Requires the `vocalparam.read` capability.

#### Parameters

##### params

[`VocalpitchVibratoParams`](VocalpitchVibratoParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`VocalpitchVibratoResult`](VocalpitchVibratoResult.md)\>

***

### voicing()

```ts
voicing(params, options?): Promise<VocalpitchVoicingResult>;
```

Report a clip's stored voicing overrides, where they may be written, and the unvoiced ranges that result.

Requires the `vocalparam.read` capability.

#### Parameters

##### params

[`VocalpitchVoicingParams`](VocalpitchVoicingParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`VocalpitchVoicingResult`](VocalpitchVoicingResult.md)\>

***

### write()

```ts
write(params, options?): Promise<VocalpitchWriteResult>;
```

Replace the drawn pitch over the span its payload's anchors name.

Requires the `vocalparam.write` capability.

#### Parameters

##### params

[`VocalpitchWriteParams`](VocalpitchWriteParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`VocalpitchWriteResult`](VocalpitchWriteResult.md)\>
