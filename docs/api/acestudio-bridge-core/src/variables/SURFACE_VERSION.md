# Variable: SURFACE\_VERSION

```ts
const SURFACE_VERSION: "20.0" = '20.0';
```

The contract surface version these bindings were generated from (`feature.revision`). The host stamps its own into the handshake response as `surfaceVersion`, and nothing compares the two — deliberately, because one number cannot say whether a call will work, and a whole-surface gate would refuse a consumer over changes it never touches. Released versions are monotonic, and a later release contains everything an earlier one did; that is all the number promises. A move in either position does not mean a feature landed or something broke, and reaching some version does not mean a given method exists. Changes that reach this package are described in its own `CHANGELOG.md`. Clearing the protocol handshake does not guarantee that any given method has the shape you expect: no method-level compatibility check exists yet, and building one is open work.
