# Interface: GenerativeOperations

The `generative` operations, mirroring the canonical operation tree 1:1.

## Methods

### addALayer()

```ts
addALayer(params, options?): Promise<GenerativeAddALayerResult>;
```

Generate an accompaniment layer over what the project already plays.

Requires the `generative.add-a-layer` capability.

Pay-gated on `credits(add-a-layer)`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params

[`GenerativeAddALayerParams`](GenerativeAddALayerParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeAddALayerResult`](GenerativeAddALayerResult.md)\>

***

### inspireMe()

```ts
inspireMe(params, options?): Promise<GenerativeInspireMeResult>;
```

Generate a song from an idea or from lyrics. Launches a staged job. The text rules run before the credit check, so a refused call costs nothing.

Requires the `generative.inspire-me` capability.

Pay-gated on `credits(song-generator)`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params

[`GenerativeInspireMeParams`](GenerativeInspireMeParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeInspireMeResult`](GenerativeInspireMeResult.md)\>

***

### inspireMeHistoryDelete()

```ts
inspireMeHistoryDelete(params, options?): Promise<void>;
```

Delete one audio result from the account's Inspire Me history. Irreversible: the audio is gone from the account, on every machine. Registers nothing and deletes nothing else — the generation's other audios stay.

Requires the `generative-history.control` capability.

#### Parameters

##### params

[`GenerativeInspireMeHistoryDeleteParams`](GenerativeInspireMeHistoryDeleteParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<`void`\>

***

### inspireMeHistoryGet()

```ts
inspireMeHistoryGet(params, options?): Promise<GenerativeInspireMeHistoryGetResult>;
```

One Inspire Me generation by task id, from the pages `history list` fetched.

Requires the `generative-history.read` capability.

#### Parameters

##### params

[`GenerativeInspireMeHistoryGetParams`](GenerativeInspireMeHistoryGetParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeInspireMeHistoryGetResult`](GenerativeInspireMeHistoryGetResult.md)\>

***

### inspireMeHistoryList()

```ts
inspireMeHistoryList(params?, options?): Promise<GenerativeInspireMeHistoryListResult>;
```

List the account's Inspire Me results, newest first. Registers what it reads into the job ledger, so an id from here places with `job place`.

Requires the `generative-history.read` capability.

#### Parameters

##### params?

[`GenerativeInspireMeHistoryListParams`](GenerativeInspireMeHistoryListParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeInspireMeHistoryListResult`](GenerativeInspireMeHistoryListResult.md)\>

***

### musicEnhancer()

```ts
musicEnhancer(params?, options?): Promise<GenerativeMusicEnhancerResult>;
```

Re-produce the current arrangement selection as a new arrangement. Launches a staged job. Set the source first with `selection set`; the operation reads the live selection exactly as the panel does, and refuses before any credit-charged work when it is missing, degenerate, or outside the Enhancer's duration window.

Requires the `generative.music-enhancer` capability.

Pay-gated on `credits(music-enhancer)`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params?

[`GenerativeMusicEnhancerParams`](GenerativeMusicEnhancerParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeMusicEnhancerResult`](GenerativeMusicEnhancerResult.md)\>

***

### musicEnhancerHistoryGet()

```ts
musicEnhancerHistoryGet(params, options?): Promise<GenerativeMusicEnhancerHistoryGetResult>;
```

One Music Enhancer generation by task id, from the pages `history list` fetched.

Requires the `generative-history.read` capability.

#### Parameters

##### params

[`GenerativeMusicEnhancerHistoryGetParams`](GenerativeMusicEnhancerHistoryGetParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeMusicEnhancerHistoryGetResult`](GenerativeMusicEnhancerHistoryGetResult.md)\>

***

### musicEnhancerHistoryList()

```ts
musicEnhancerHistoryList(params?, options?): Promise<GenerativeMusicEnhancerHistoryListResult>;
```

List the account's Music Enhancer results, newest first. Registers what it reads into the job ledger, so an id from here places with `job place`.

Requires the `generative-history.read` capability.

#### Parameters

##### params?

[`GenerativeMusicEnhancerHistoryListParams`](GenerativeMusicEnhancerHistoryListParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeMusicEnhancerHistoryListResult`](GenerativeMusicEnhancerHistoryListResult.md)\>

***

### musicEnhancerResultsDelete()

```ts
musicEnhancerResultsDelete(params, options?): Promise<void>;
```

Delete one audio result from the account's Music Enhancer results. Irreversible, as the Inspire Me delete is.

Requires the `generative-history.control` capability.

#### Parameters

##### params

[`GenerativeMusicEnhancerResultsDeleteParams`](GenerativeMusicEnhancerResultsDeleteParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<`void`\>

***

### musicEnhancerResultsList()

```ts
musicEnhancerResultsList(params, options?): Promise<GenerativeMusicEnhancerResultsListResult>;
```

One Music Enhancer session's results — the enhanced tracks it produced, newest first. Each audio answers with its durable result id and local state, registered exactly as the account history's read registers them.

Requires the `generative-history.read` capability.

#### Parameters

##### params

[`GenerativeMusicEnhancerResultsListParams`](GenerativeMusicEnhancerResultsListParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeMusicEnhancerResultsListResult`](GenerativeMusicEnhancerResultsListResult.md)\>

***

### musicEnhancerResultsRename()

```ts
musicEnhancerResultsRename(params, options?): Promise<void>;
```

Rename one Music Enhancer enhanced track. The name is the generation's, so every audio beneath it reports the new title afterwards.

Requires the `generative-history.control` capability.

#### Parameters

##### params

[`GenerativeMusicEnhancerResultsRenameParams`](GenerativeMusicEnhancerResultsRenameParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<`void`\>

***

### musicEnhancerSessionsDelete()

```ts
musicEnhancerSessionsDelete(params, options?): Promise<void>;
```

Delete a Music Enhancer analysis session, and with it every result it produced — the panel's context-menu Delete (#4751). Irreversible: the session and its enhanced tracks are gone from the account, on every machine, and the reads and the ledger forget them.

Requires the `generative-history.control` capability.

#### Parameters

##### params

[`GenerativeMusicEnhancerSessionsDeleteParams`](GenerativeMusicEnhancerSessionsDeleteParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<`void`\>

***

### musicEnhancerSessionsList()

```ts
musicEnhancerSessionsList(params?, options?): Promise<GenerativeMusicEnhancerSessionsListResult>;
```

List the account's Music Enhancer analysis sessions, newest first.

Requires the `generative-history.read` capability.

#### Parameters

##### params?

[`GenerativeMusicEnhancerSessionsListParams`](GenerativeMusicEnhancerSessionsListParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeMusicEnhancerSessionsListResult`](GenerativeMusicEnhancerSessionsListResult.md)\>

***

### musicEnhancerSessionsRename()

```ts
musicEnhancerSessionsRename(params, options?): Promise<void>;
```

Rename a Music Enhancer analysis session.

Requires the `generative-history.control` capability.

#### Parameters

##### params

[`GenerativeMusicEnhancerSessionsRenameParams`](GenerativeMusicEnhancerSessionsRenameParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<`void`\>

***

### soundGenerator()

```ts
soundGenerator(params, options?): Promise<GenerativeSoundGeneratorResult>;
```

Generate a sound from a text prompt into a range on an audio track.

Requires the `generative.sound-generator` capability.

Pay-gated on `credits(sound-generator)`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params

[`GenerativeSoundGeneratorParams`](GenerativeSoundGeneratorParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeSoundGeneratorResult`](GenerativeSoundGeneratorResult.md)\>

***

### soundGeneratorExamples()

```ts
soundGeneratorExamples(params?, options?): Promise<GenerativeSoundGeneratorExamplesResult>;
```

Read the Sound Generator's example prompt pool for a model — the same chips its panel offers.

Requires the `generative.sound-generator` capability.

#### Parameters

##### params?

[`GenerativeSoundGeneratorExamplesParams`](GenerativeSoundGeneratorExamplesParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeSoundGeneratorExamplesResult`](GenerativeSoundGeneratorExamplesResult.md)\>

***

### speechGenerator()

```ts
speechGenerator(params, options?): Promise<GenerativeSpeechGeneratorResult>;
```

Speak a script onto a track at a tick.

Requires the `generative.speech-generator` capability.

Pay-gated on `credits(speech-generator)`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params

[`GenerativeSpeechGeneratorParams`](GenerativeSpeechGeneratorParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeSpeechGeneratorResult`](GenerativeSpeechGeneratorResult.md)\>

***

### speechGeneratorVoicesList()

```ts
speechGeneratorVoicesList(params?, options?): Promise<GenerativeSpeechGeneratorVoicesListResult>;
```

List a provider's voice library with the panel's filters.

Requires the `generative-voice-library.read` capability.

#### Parameters

##### params?

[`GenerativeSpeechGeneratorVoicesListParams`](GenerativeSpeechGeneratorVoicesListParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeSpeechGeneratorVoicesListResult`](GenerativeSpeechGeneratorVoicesListResult.md)\>

***

### speechGeneratorVoicesRecent()

```ts
speechGeneratorVoicesRecent(params?, options?): Promise<GenerativeSpeechGeneratorVoicesRecentResult>;
```

Read the account's Recent voices for a provider.

Requires the `generative-voice-library.read` capability.

#### Parameters

##### params?

[`GenerativeSpeechGeneratorVoicesRecentParams`](GenerativeSpeechGeneratorVoicesRecentParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeSpeechGeneratorVoicesRecentResult`](GenerativeSpeechGeneratorVoicesRecentResult.md)\>

***

### speechGeneratorVoicesTags()

```ts
speechGeneratorVoicesTags(params?, options?): Promise<GenerativeSpeechGeneratorVoicesTagsResult>;
```

Read the filter dimensions and their values for a provider.

Requires the `generative-voice-library.read` capability.

#### Parameters

##### params?

[`GenerativeSpeechGeneratorVoicesTagsParams`](GenerativeSpeechGeneratorVoicesTagsParams.md)

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`GenerativeSpeechGeneratorVoicesTagsResult`](GenerativeSpeechGeneratorVoicesTagsResult.md)\>

***

### stemSplitter()

```ts
stemSplitter(params, options?): Promise<GenerativeStemSplitterResult>;
```

Split audio clips into separate stems on new tracks.

Requires the `generative.stem-splitter` capability.

Pay-gated on `credits(stem-splitter)`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params

[`GenerativeStemSplitterParams`](GenerativeStemSplitterParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeStemSplitterResult`](GenerativeStemSplitterResult.md)\>

***

### vocalToMidi()

```ts
vocalToMidi(params, options?): Promise<GenerativeVocalToMidiResult>;
```

Transcribe an audio clip's vocal, or a span of it, into notes on a Sing track, and turn that span of the source off, as the Vocal to MIDI dialog does.

Requires the `generative.vocal-to-midi` capability.

Pay-gated on `membership`: an account that does not satisfy it is refused, without a purchase prompt.

#### Parameters

##### params

[`GenerativeVocalToMidiParams`](GenerativeVocalToMidiParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeVocalToMidiResult`](GenerativeVocalToMidiResult.md)\>

***

### voiceChangerConvert()

```ts
voiceChangerConvert(params, options?): Promise<GenerativeVoiceChangerConvertResult>;
```

Re-sing rendered audio in one or more other voices.

Requires the `generative.voice-changer` capability.

#### Parameters

##### params

[`GenerativeVoiceChangerConvertParams`](GenerativeVoiceChangerConvertParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeVoiceChangerConvertResult`](GenerativeVoiceChangerConvertResult.md)\>

***

### voiceChangerModels()

```ts
voiceChangerModels(params?, options?): Promise<GenerativeVoiceChangerModelsResult>;
```

List the Voice Changer models this account can convert with — every id `generative voice-changer convert` accepts, across all three of the panel's pages.

Requires the `generative.voice-changer` capability.

#### Parameters

##### params?

[`GenerativeVoiceChangerModelsParams`](GenerativeVoiceChangerModelsParams.md)

##### options?

[`MutatingCallOptions`](MutatingCallOptions.md)

#### Returns

`Promise`\<[`GenerativeVoiceChangerModelsResult`](GenerativeVoiceChangerModelsResult.md)\>
