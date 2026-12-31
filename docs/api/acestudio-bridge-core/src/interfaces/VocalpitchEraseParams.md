# Interface: VocalpitchEraseParams

Arguments for `vocalpitch erase`.

## Properties

### begin

```ts
begin: number;
```

First clip-local tick to erase, inclusive. Fractional ticks are kept.

***

### clipUuid

```ts
clipUuid: string;
```

Clip id, as reported by `clip list` (braced form).

***

### end

```ts
end: number;
```

Clip-local tick to erase up to, exclusive. Must exceed `begin`: a span of zero width removes nothing, and accepting it silently would report an erase that did not happen.
