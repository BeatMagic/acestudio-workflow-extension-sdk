# Interface: EditorOpenResult

Success payload of `editor open`.

## Properties

### placement

```ts
placement: "docked" | "detached";
```

Where the Clip editor is (CONTEXT.md **Docked** / **Detached**). Detached is the user's global setting, kept across projects and sessions. No Operation docks or detaches the editor: ask the user. The detach button at the right end of the Clip editor's header detaches it; closing the detached window docks it back, and so does opening a project saved with the editor closed.

***

### wasAlreadyVisible

```ts
wasAlreadyVisible: boolean;
```

True if the Clip editor already showed before this call (`editor status`'s `isVisible`).
