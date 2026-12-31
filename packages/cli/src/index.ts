export { run, type RunDeps } from "./app";
export { ExitCode, exitForServiceCode } from "./exit-codes";
export { PRODUCTION_SERVICE, resolveService, type ResolvedService } from "./service";
export { deriveBundleName } from "./bundle/manifest";
export { listSourceTree, PackError, packTree, type SourceFile, type SourceTree } from "./bundle/pack";
export { ZipError } from "./bundle/zip-format";
export { withZip, type ZipDigests, type ZipEntry, type ZipReader } from "./bundle/zip-reader";
export { ZipWriter, type ZipSource } from "./bundle/zip-writer";
export { verifyBundle, type VerifyResult } from "./verify/verify";
export { defaultRoots, loadRoots, parseRoots, RootsError } from "./verify/roots";
export {
  mintAdhocIdentity,
  submitBundle,
  type ServiceError,
  type SignedResult,
} from "./submit/client";
export { classifyCredential, type CredentialKind } from "./credentials/classify";
export {
  appDataDir,
  FileCredentialStore,
  type CredentialStore,
} from "./credentials/store";
export {
  defaultCredentialStore,
  KeychainCredentialStore,
  KeychainOrFileStore,
  keychainAvailable,
  napiKeyring,
  type KeyringPort,
} from "./credentials/keychain";
export { resolveCredential, TOKEN_ENV_VAR, type ResolvedCredential } from "./credentials/resolve";
export { configPath, loadServiceAliases } from "./config";
