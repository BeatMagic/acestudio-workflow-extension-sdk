# Interface: AppAwaitingUserResult

Success payload of `app awaiting-user`.

## Properties

### awaitingUser?

```ts
optional awaitingUser?: {
  note: string;
  stage: string;
};
```

One screen that is up and that only the user can clear.

#### note

```ts
note: string;
```

The sentence to hand to the user, written for the agent to relay as-is ("Ask the user to finish signing in to ACE Studio, then retry."). The deliverable, not decoration: an agent that cannot name the right instruction is back to guessing, and "sign in" is the one instruction that unblocks a signed-out user.

#### stage

```ts
stage: string;
```

Which stage of bring-up the screen belongs to. An **open** vocabulary. The values this build emits are `sign-in` (a sign-in screen is up), `first-run-setup` (the first-run introduction is up) and `onboarding` (the first-run setup steps are up). A consumer must treat a value it does not recognise as an unknown stage it still surfaces, with the note beside it, rather than as a protocol error (ADR 0133): a newer Studio may report a stage this caller predates, and the note is still the sentence to relay.

***

### editorReady?

```ts
optional editorReady?: boolean;
```

Whether the editor is built and the sign-in screen is not up. While it is false, commands that need the editor cannot run. Absent from a host that predates the field.

***

### warnings?

```ts
optional warnings?: {
  code: string;
  hint?: string;
  message: string;
}[];
```

What keeps part of ACE Studio from working while it runs. `ACCESS_DENIED`: the system refused to run the process local AI features need. Absent when there is nothing to report.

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
