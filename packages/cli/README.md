# @timedomain/aceworkflow

The toolchain for ACE Studio extensions. It packs your source tree into a
`.aceworkflow` bundle, gets that bundle signed so ACE Studio will load it, and checks
a signed bundle the way the app will before you hand it to anyone.

## Commands

```
aceworkflow pack   <dir> [-o <out.aceworkflow>]     pack a source tree (local, deterministic)
aceworkflow submit <bundle.aceworkflow> [-o <out>]  submit a prebuilt bundle to be signed
aceworkflow verify <bundle.aceworkflow> [--roots <file>]   check a signed bundle
aceworkflow sign   <dir|bundle> [-o <out>] [--roots <file>]   pack → submit → self-verify → write
aceworkflow release <signed bundle> --channel test|production [--install-if-missing]
                                                    make it the version ACE Studio installs by itself

aceworkflow login  [--token <bearer> | --ad-hoc]    store a credential for a service
aceworkflow logout                                  forget the stored credential
aceworkflow whoami                                  show the resolved credential
```

Global options: `--service <url>` (defaults to production), `--token <bearer>`,
`--roots <file>` (trust anchor for `verify`, and for the check that `sign` and
`release` make themselves), `--json`, `--quiet`, `-y/--yes`, `--help`, `--version`.

## What goes into a bundle

`pack` and `sign <dir>` take every regular file of the directory. Symbolic links are
left out, so that a link can never pull in something from outside of it, and so are
`.aceworkflow` files, which are mostly older results of `sign`. A warning says how many
there were. The same files always give the same bytes.

`sign <bundle>` and `submit` keep the compressed data of a bundle as it is, and write
the archive around it anew. An archive comment, directory entries and bytes that belong
to no file do not end up in the signed bundle.

## Large bundles

A bundle and the files in it may be of any size. They are read and written in pieces, so
memory does not grow with them, but the disk needs room for a second copy: the bundle is
built next to the output, as `.aceworkflow-<output>.<random>.partial`, and moved into place
when it is signed. The service signs up to 100,000 files.

What the service signs is the list of file hashes. It may also ask for the bundle itself,
to keep it for a while in case of abuse. The bundle is then uploaded in parts, and what
fails for a passing reason is tried again. If the upload is interrupted all the same, run
the same command again: it continues where it stopped, for a day, as long as the files
are the same.

An older signing service takes whole bundles only. The CLI notices that by itself, and
says so when the bundle is over that service's limits: 32 MiB, or 16 MiB when signing
ad-hoc, 96 MiB unpacked, and 10,000 files.

## Releasing

`release` is for ACE Studio's own extensions. It gives a signed bundle to the update
registry, and every Studio that follows the channel then installs that version by itself.
The extension and the version come from the bundle. It needs an API token with the
`release` scope for that extension and channel. An ad-hoc identity cannot release.

With `--install-if-missing`, Studios that do not have the extension install it too. If the
result says `"offered": false`, a higher version already covers every Studio that could
run this one.

## Credentials

One bearer credential resolves in order: `--token` → `ACEWORKFLOW_TOKEN` → the
stored credential → an interactive prompt. The service decides whether a bearer
is a registered API token or an ad-hoc secret; the client never declares a
kind. `--ad-hoc` means "mint an anonymous identity if I have none". The env var
always wins and is never persisted — that is the CI and agent path.

Stored credentials go in the OS keychain (macOS Keychain, Windows Credential
Manager, Linux Secret Service) when one is available, and fall back to a
`0600` file under the OS app-data directory otherwise — Git's credential-helper
model. Either way they are keyed by service origin, so a production bearer and
a dev bearer never collide. Set `ACEWORKFLOW_CREDENTIAL_STORE=file` to force the
file store (useful in CI images).

## Targeting a service

Production is compiled in and silent. `--service <url>` or `ACEWORKFLOW_SERVICE`
overrides it with any URL, and an override is always announced (on stderr, even
under `--json`/`--quiet`) so a command can never quietly hit a non-production
backend.

For a name you use often, define an alias in `config.json` (in the OS app-data
directory) and pass it to `--service`:

```json
{ "services": { "dev": "https://…" } }
```

`--service dev` then resolves from your own config — no non-production host is
baked into this package.

## Non-interactive use

A non-TTY session never prompts; `-y` forces the same. `--json` emits a single
machine-readable object on stdout on every path — a result on success,
`{ error, code }` on failure — and the process exit code maps the service's
own refusal codes (see `ExitCode`). Progress is shown only on a terminal, on stderr,
and never with `--json` or `--quiet`.
