# Interface: GenerativeSoundGeneratorExamplesResult

Success payload of `generative sound-generator examples`.

## Properties

### count

```ts
count: number;
```

***

### examples

```ts
examples: {
  displayName: string;
  prompt: string;
}[];
```

Every example the server configures for the model, in the table's order — whole and unshuffled, so the pool a caller offers is the pool the panel draws from. Empty while `status` is `warming`.

#### displayName

```ts
displayName: string;
```

#### prompt

```ts
prompt: string;
```

***

### model

```ts
model: "seedaudio" | "elevenlabs";
```

Which Sound Generator model a launch uses — the panel's model selector. The model is a parameter and never inferred: each owns its own duration window, parameter set and price lane, so choosing one is choosing what can be asked for and what it costs.

***

### status

```ts
status: "warming" | "ready";
```

Whether an example listing is the fetched pool. The pool is a server-configured table fetched once per session, so a listing in a settled session is `ready`. A fetch still in flight — or one the network lost — leaves it empty, and an empty list is then "ask again", not "the server offers no examples". Saying which is what keeps a caller from drawing the wrong conclusion from zero rows.
