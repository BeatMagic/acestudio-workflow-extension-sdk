# Interface: AppOperations

The `app` operations, mirroring the canonical operation tree 1:1.

## Methods

### awaitingUser()

```ts
awaitingUser(options?): Promise<AppAwaitingUserResult>;
```

Report the screen standing between the user and progress, if one is up, with a sentence the caller can relay to its user. Leaves `awaitingUser` absent when nothing is blocking.

Requires the `app.state` capability.

#### Parameters

##### options?

[`CallOptions`](CallOptions.md)

#### Returns

`Promise`\<[`AppAwaitingUserResult`](AppAwaitingUserResult.md)\>
