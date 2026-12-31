# Interface: AutomationReEnableParams

Arguments for `automation re-enable`.

## Properties

### moduleId?

```ts
optional moduleId?: string;
```

***

### param

```ts
param: string;
```

Opaque parameter key returned by targets or list.

***

### region?

```ts
optional region?: string;
```

***

### slot?

```ts
optional slot?: string;
```

***

### trackIndex?

```ts
optional trackIndex?: number;
```

***

### trackUuid?

```ts
optional trackUuid?: string;
```

Track and module address as in ReadParams. Omit both moduleId and slot for the Mixer.
