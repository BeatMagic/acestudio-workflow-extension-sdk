# Interface: GenerativeMusicEnhancerSessionsListResult

Success payload of `generative music-enhancer sessions list`.

## Properties

### page

```ts
page: number;
```

The page this answer names (echoed from the request).

***

### pageSize

```ts
pageSize: number;
```

The page size this answer names (echoed from the request).

***

### sessions

```ts
sessions: {
  audioUrl?: string;
  bpm?: string;
  enableBeat: boolean;
  id: number;
  lyrics: string;
  status: "failed" | "ready" | "analyzing";
  tags: string;
  taskId: string;
  title: string;
}[];
```

The requested page's sessions, newest first. Empty while `status` is `warming`.

#### audioUrl?

```ts
optional audioUrl?: string;
```

The analyzed source audio's url, when the row carries one.

#### bpm?

```ts
optional bpm?: string;
```

The analyzed tempo, as the server sends it.

#### enableBeat

```ts
enableBeat: boolean;
```

Whether the analysis matched the source's tempo. Always reported: the server's row defaults a missing flag to off, so the field always has a definite value.

#### id

```ts
id: number;
```

The session row's server id.

#### lyrics

```ts
lyrics: string;
```

What the analysis transcribed from the source, if anything.

#### status

```ts
status: "failed" | "ready" | "analyzing";
```

How far one Music Enhancer session's analysis has settled, as the server reports it.

#### tags

```ts
tags: string;
```

What the analysis inferred, before the user edits them.

#### taskId

```ts
taskId: string;
```

The analysis task id — the session's durable name, the key `results list` filters on and `sessions rename` takes.

#### title

```ts
title: string;
```

***

### status

```ts
status: "warming" | "ready";
```

Whether the page a generated-results read answers is the fetched one. Shared by every paged read here — the account history, the sessions list, one session's results — because they share the poll contract.

***

### total

```ts
total: number;
```

Every session the account holds, as the server reported. 0 while nothing has been fetched yet.
