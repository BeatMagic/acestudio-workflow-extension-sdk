# Interface: VocalpitchCarbonCopyResult

Success payload of `vocalpitch carbon-copy`.

## Properties

### clipUuid

```ts
clipUuid: string;
```

The clip carbon-copied into.

***

### fingerprint

```ts
fingerprint: Fingerprint;
```

The drawn curve's content token *after* the copy — what to carry into the next guarded write without re-reading.

***

### requested

```ts
requested: {
  begin: number;
  end: number;
};
```

A clip-local tick span that includes **both ends**, `[begin, end]`. What the two gesture verbs (`carbon-copy`, `modulate`) take and report, and only they: the tools mirror a brush drag, and a drag covers its closing sample. Everything else on this surface — `TickSpan` for reads and voicing, `erase`, `set-voicing` — is half-open.

#### begin

```ts
begin: number;
```

Inclusive.

#### end

```ts
end: number;
```

Inclusive.
