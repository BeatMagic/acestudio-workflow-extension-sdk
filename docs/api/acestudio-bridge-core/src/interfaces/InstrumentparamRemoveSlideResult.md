# Interface: InstrumentparamRemoveSlideResult

Success payload of `instrumentparam remove-slide`.

## Properties

### blocks

```ts
blocks: {
  begin: number;
  direction: "up" | "down";
  edges: ("begin" | "end")[];
  end: number;
  id: string;
}[];
```

#### begin

```ts
begin: number;
```

#### direction

```ts
direction: "up" | "down";
```

#### edges

```ts
edges: ("begin" | "end")[];
```

Edges that can be dragged on this displayed block.

#### end

```ts
end: number;
```

#### id

```ts
id: string;
```

Opaque block ID valid for this projection fingerprint.

***

### changed?

```ts
optional changed?: boolean;
```

On a mutation, whether the note slides changed.

***

### clipUuid

```ts
clipUuid: string;
```

***

### fingerprint

```ts
fingerprint: Fingerprint;
```
