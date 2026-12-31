# Interface: VocalpitchWriteResult

Success payload of `vocalpitch write`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

The clip written to.

***

### count

```ts
count: number;
```

Anchors written, gap markers included.

***

### fingerprint

```ts
fingerprint: Fingerprint;
```

The drawn curve's content token *after* the write — what to carry into the next guarded write without re-reading.
