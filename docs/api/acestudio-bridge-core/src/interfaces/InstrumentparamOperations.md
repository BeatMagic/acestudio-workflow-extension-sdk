# Interface: InstrumentparamOperations

The `instrumentparam` operations, mirroring the canonical operation tree 1:1.

## Methods

### adjustSlide()

```ts
adjustSlide(params, options?): Promise<InstrumentparamAdjustSlideResult>;
```

Move one editable reach edge of a block from the fingerprinted projection.

Requires the `instrumentparam.write` capability.

#### Parameters

##### params

[`InstrumentparamAdjustSlideParams`](InstrumentparamAdjustSlideParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamAdjustSlideResult`](InstrumentparamAdjustSlideResult.md)\>

***

### createSlide()

```ts
createSlide(params, options?): Promise<InstrumentparamCreateSlideResult>;
```

Pull from the named note’s head or tail by a positive number of ticks.

Requires the `instrumentparam.write` capability.

#### Parameters

##### params

[`InstrumentparamCreateSlideParams`](InstrumentparamCreateSlideParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamCreateSlideResult`](InstrumentparamCreateSlideResult.md)\>

***

### erase()

```ts
erase(params, options?): Promise<InstrumentparamEraseResult>;
```

Restore Dynamic to Auto or clear a switch interval using the Piano Roll eraser boundaries.

Requires the `instrumentparam.write` capability.

#### Parameters

##### params

[`InstrumentparamEraseParams`](InstrumentparamEraseParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamEraseResult`](InstrumentparamEraseResult.md)\>

***

### listLanes()

```ts
listLanes(params, options?): Promise<InstrumentparamListLanesResult>;
```

Discover the lane keys and value constraints in the current leader’s Piano Roll tab order.

Requires the `instrumentparam.read` capability.

#### Parameters

##### params

[`InstrumentparamListLanesParams`](InstrumentparamListLanesParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamListLanesResult`](InstrumentparamListLanesResult.md)\>

***

### read()

```ts
read(params, options?): Promise<InstrumentparamReadResult>;
```

Read authored Dynamic or switch intervals, or sample the latest realized Dynamic energy.

Requires the `instrumentparam.read` capability.

#### Parameters

##### params

[`InstrumentparamReadParams`](InstrumentparamReadParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamReadResult`](InstrumentparamReadResult.md)\>

***

### removeSlide()

```ts
removeSlide(params, options?): Promise<InstrumentparamRemoveSlideResult>;
```

Remove every note endpoint that contributes to the named projected block.

Requires the `instrumentparam.write` capability.

#### Parameters

##### params

[`InstrumentparamRemoveSlideParams`](InstrumentparamRemoveSlideParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamRemoveSlideResult`](InstrumentparamRemoveSlideResult.md)\>

***

### slides()

```ts
slides(params, options?): Promise<InstrumentparamSlidesResult>;
```

Read the projected Slide blocks and the fingerprint that identifies their snapshot.

Requires the `instrumentparam.read` capability.

#### Parameters

##### params

[`InstrumentparamSlidesParams`](InstrumentparamSlidesParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamSlidesResult`](InstrumentparamSlidesResult.md)\>

***

### write()

```ts
write(params, options?): Promise<InstrumentparamWriteResult>;
```

Draw one sparse Dynamic stroke or enable one interval of a configured switch notation.

Requires the `instrumentparam.write` capability.

#### Parameters

##### params

[`InstrumentparamWriteParams`](InstrumentparamWriteParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`InstrumentparamWriteResult`](InstrumentparamWriteResult.md)\>
