# Interface: AutomationOperations

The `automation` operations, mirroring the canonical operation tree 1:1.

## Methods

### batch()

```ts
batch(params, options?): Promise<AutomationBatchResult>;
```

Preview or commit an ordered set of Automation edits as one undo step.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationBatchParams`](AutomationBatchParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`AutomationBatchResult`](AutomationBatchResult.md)\>

***

### clear()

```ts
clear(params, options?): Promise<AutomationClearResult>;
```

Remove points inside an inclusive range or explicitly clear a whole lane.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationClearParams`](AutomationClearParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationClearResult`](AutomationClearResult.md)\>

***

### copy()

```ts
copy(params, options?): Promise<AutomationCopyResult>;
```

Copy within one lane or between two continuous controls or two switches. Continuous values use normalized travel including the Volume taper. Switches keep each point's state. Multi-state choices cannot cross lanes.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationCopyParams`](AutomationCopyParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationCopyResult`](AutomationCopyResult.md)\>

***

### list()

```ts
list(params?, options?): Promise<AutomationListResult>;
```

Inventory authored Automation lanes, including unavailable targets.

Requires the `automation.read` capability.

#### Parameters

##### params?

[`AutomationListParams`](AutomationListParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`AutomationListResult`](AutomationListResult.md)\>

***

### offset()

```ts
offset(params, options?): Promise<AutomationOffsetResult>;
```

Adjust a continuous Automation lane without moving silent Volume points.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationOffsetParams`](AutomationOffsetParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationOffsetResult`](AutomationOffsetResult.md)\>

***

### ramp()

```ts
ramp(params, options?): Promise<AutomationRampResult>;
```

Draw a straight or bent transition on a continuous control.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationRampParams`](AutomationRampParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationRampResult`](AutomationRampResult.md)\>

***

### read()

```ts
read(params, options?): Promise<AutomationReadResult>;
```

Read exact authored points on a lane or within an inclusive range.

Requires the `automation.read` capability.

#### Parameters

##### params

[`AutomationReadParams`](AutomationReadParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`AutomationReadResult`](AutomationReadResult.md)\>

***

### reEnable()

```ts
reEnable(params, options?): Promise<AutomationReEnableResult>;
```

Resume one suspended lane without changing any other target.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationReEnableParams`](AutomationReEnableParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationReEnableResult`](AutomationReEnableResult.md)\>

***

### removePoint()

```ts
removePoint(params, options?): Promise<AutomationRemovePointResult>;
```

Remove all points at one position, including both sides of a step.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationRemovePointParams`](AutomationRemovePointParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationRemovePointResult`](AutomationRemovePointResult.md)\>

***

### setPoint()

```ts
setPoint(params, options?): Promise<AutomationSetPointResult>;
```

Set the outgoing value at a project tick or add a new Automation point.

Requires the `automation.write` capability.

#### Parameters

##### params

[`AutomationSetPointParams`](AutomationSetPointParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationSetPointResult`](AutomationSetPointResult.md)\>

***

### targets()

```ts
targets(params?, options?): Promise<AutomationTargetsResult>;
```

Discover automatable Mixer and plugin controls on one Track or the Master.

Requires the `automation.read` capability.

#### Parameters

##### params?

[`AutomationTargetsParams`](AutomationTargetsParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`AutomationTargetsResult`](AutomationTargetsResult.md)\>

***

### value()

```ts
value(params, options?): Promise<AutomationValueResult>;
```

Evaluate a curve without moving the playhead.

Requires the `automation.read` capability.

#### Parameters

##### params

[`AutomationValueParams`](AutomationValueParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`AutomationValueResult`](AutomationValueResult.md)\>

***

### write()

```ts
write(params?, options?): Promise<AutomationWriteResult>;
```

Replace an Automation span or explicitly replace a whole curve.

Requires the `automation.write` capability.

#### Parameters

##### params?

[`AutomationWriteParams`](AutomationWriteParams.md)

##### options?

[`PreconditionCallOptions`](PreconditionCallOptions.md)

#### Returns

`Promise`\<[`AutomationWriteResult`](AutomationWriteResult.md)\>
