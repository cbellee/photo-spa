# Contributor and agent guide

## Scope and workflow

- Name feature branches `feature/<feature-name>`, using a short kebab-case
  name, for example `feature/raw-image-uploads`. The container workflow
  recognises `feature/**`; automatic builds also require a change matching
  its path filters. Never implement features directly on `main`.
- Check the branch and worktree before editing. Preserve unrelated changes;
  keep fixes focused and avoid incidental refactoring or formatting.
- Do not commit, push, publish images or deploy unless requested.
- Do not commit credentials, private photographs or local environment files.
  Never delete user samples or generated deliverables during cleanup.
- The Go backend lives in a separate repository. Coordinate API contracts,
  but do not change that repository without a corresponding request.

## Deployment topology

The complete solution is deployed to two Azure regions: one for staging and a
different region for production. It is also deployed locally on the Talos
Kubernetes cluster on `cb-ubuntu-pc`; local Kubernetes is a separate target,
not the Azure staging environment.

- Azure deployments use Azure Blob Storage and Azure Event Grid.
- Local Kubernetes uses the `blobEmu` container instead of Azure Blob Storage
  and RabbitMQ instead of Azure Event Grid for blob-created event delivery.
- Preserve SPA compatibility with both targets. Use configured API/storage
  endpoints and existing service boundaries, rather than hardcoding Azure
  hosts, local cluster addresses or environment-specific behavior in components.

## Structure and implementation

- This is a React/TypeScript SPA built with Vite and npm. Keep
  `package-lock.json` consistent with dependency changes; do not introduce a
  second package manager.
- Put UI components in `src/components`, reusable hooks in `src/hooks`,
  shared state/providers in `src/context`, and shared domain types in
  `src/types`. Reuse existing utilities rather than duplicating behavior.
- Keep HTTP operations in `src/services`. Reuse `apiClient` for the configured
  endpoint, timeout, HTTPS handling and existing retry behavior.
  Use `FileUploadService` for multipart uploads and photo updates.
- Read endpoint and upload-concurrency settings through `src/config/apiConfig.ts`.
  Vite `VITE_*` settings are client-visible build-time values, not secret
  storage or automatically changeable nginx runtime settings.
- Reuse `useAuth` and the existing MSAL configuration. Preserve bearer-token
  handling for protected mutations; never log tokens or bypass authorization.
- Follow React hook rules and preserve effect cleanup. Prefer typed props,
  shared models, explicit state and immutable updates over `any`, unsafe casts
  or direct state mutation.
- Match the surrounding file's formatting; the repository contains mixed
  styles. Do not introduce a formatter or rewrite whole files for style.
- Reuse Tailwind theme tokens and `ThemeContext`; preserve light/dark themes,
  responsive layouts, keyboard operation and accessible names for controls.
- Surface failures using the existing UI error/progress patterns. Do not turn
  unexpected API errors into empty lists or apparent success. Preserve
  endpoint-specific handling of expected responses such as collection 404s.

## Upload and API contracts

- Preserve multipart field names (`photo`, `metadata`), metadata field types,
  thumbnail selection, orientation handling and per-file progress/error state.
- Keep uploads bounded by the configured concurrency. Preserve cleanup of
  object URLs and other preview resources when changing their lifecycle.
- JPEG/PNG and case-insensitive `.CR2`/`.RW2` selection must keep working.
  Reuse `rawImageContentType` for RAW identification and canonical MIME
  metadata; browser-provided MIME types may be empty or generic.
- RAW uploads retain their original bytes. Show placeholders rather than
  attempting browser RAW decoding, retain thumbnail selectors, and leave RAW
  orientation/conversion to the backend rather than offering manual rotation.
- A completed upload does not mean asynchronous JPEG processing has finished.
  Keep that distinction visible; do not promise an immediately available JPEG.
- Check the whole request path when changing upload limits: nginx currently
  limits request bodies to `100m`, below the backend's 128 MiB file limit.

## Validation

- Add focused behavioral tests in `src/test` for changed behavior and important
  failure paths. Reuse `renderWithProviders`, MSAL mocks and fixtures from
  `src/test/test-utils.tsx`. Prefer Testing Library queries by role/label.
- Vitest uses `happy-dom` and `src/test/setup.js`, configured in `vite.config.js`.
  Mock service/auth boundaries instead of depending on live Azure or backend
  services. Test observable UI behavior, not implementation details.
- Run the smallest relevant test set first, then the production build for
  application changes. For upload/preview changes, from the repository root:

  ```bash
  npm test -- src/test/Upload.test.tsx src/test/ImagePreviewGrid.test.tsx
  npm run build
  ```

- `npm test` runs the full suite. `npm run lint` currently targets only
  `.js`/`.jsx`; it does not validate `.ts`/`.tsx`. The Vite build transpiles
  TypeScript but is not a standalone type-check. Report validation limits
  honestly; do not claim these commands provide full TypeScript checking.
- Use the existing scripts and installed dependencies first. Use `npm ci`
  when dependency restoration is needed, not as a routine prerequisite.
- Validate visible changes in a browser when available, including both themes
  and relevant loading/error states. Do not substitute screenshots for tests.
- Run `git diff --check` before handing off. Documentation-only changes do not
  require application tests or builds.

## Containers and documentation

- Preserve nginx SPA fallback routing and the `/api/` and `/storage/` proxies.
  The Docker build serves Vite output through nginx; do not commit generated
  `dist/` or dependency directories.
- Follow the shared [GHCR tagging policy](README.md#ghcr-image-tagging-policy):
  only main moves `latest`; stable Git release tags publish semver versions;
  feature builds use branch/SHA tags; PR builds must never log in or publish.
  Tags are immutable by convention, not enforced by this workflow.
- The container workflow publishes images only; it does not deploy the SPA.
  Use recorded image digests for repeatable coordinated backend/SPA releases.
- Update [README.md](README.md) when changing user-visible behavior,
  configuration, upload requirements or image publishing. Keep this guide
  concise and update it when its commands or conventions change.
