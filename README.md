# React + Vite

## Uploading camera RAW files

The upload picker accepts Canon `.CR2` and Panasonic `.RW2` files alongside
JPEG and PNG. Extension matching is case-insensitive. RAW files show a
filename card/placeholder because browsers cannot normally render them; they
can still be selected as album or collection thumbnails.

Uploads retain the original file bytes and send the appropriate camera RAW
MIME value even when the browser reports an empty or generic MIME type. The
backend must include RAW support and use its LibRaw-equipped resize image.
It preserves the original and asynchronously creates an oriented JPEG named
like `IMG_0001.CR2.jpg` or `P1020564.RW2.jpg`. RAW rotation is handled by the
server, so the upload card does not offer a manual rotate button.

Upload completion means the original was stored, not that JPEG processing
finished. Refresh the album after processing to see the JPEG. The backend
accepts files up to 128 MiB; deployment/proxy limits may be lower.

## GHCR image tagging policy

The SPA and backend container workflows share this policy:

| Build source | Published tags |
|---|---|
| `main` | `latest`, `sha-<full-commit-sha>` |
| Feature branch | `<sanitised-branch>`, `<sanitised-branch>-<full-commit-sha>` |
| Git release tag `v1.2.3` | `1.2.3`, `sha-<full-commit-sha>` |
| Pull request | Build only; no registry login or publishing |

Only main updates `latest`. Semver tags come only from explicit stable
`vMAJOR.MINOR.PATCH` Git tags, without leading zeroes or prerelease/build
suffixes. Invalid `v*` tags fail before publishing; release builds never move
`latest`. SHA and release tags are immutable by convention, not a registry
guarantee: do not move release tags or deliberately replace published versions.

Pushes to `main` or `feature/**` that change container inputs build and publish.
Release tag pushes ignore path filters; manual runs also support other
branches and valid release tags. Branch names are lowercased, invalid
characters become `-`, leading dots/hyphens are removed, and the branch portion
is limited to 80 characters. Reserved aliases (`latest`, `sha-*` and numeric
semver names) receive a `branch-` prefix. For example,
`feature/raw-image-uploads` publishes
`ghcr.io/cbellee/photo-spa:feature-raw-image-uploads` and
`ghcr.io/cbellee/photo-spa:feature-raw-image-uploads-<full-commit-sha>`.

```bash
gh workflow run container-image.yml \
  --repo cbellee/photo-spa --ref feature/raw-image-uploads
```

Use the matching backend feature images
`ghcr.io/cbellee/photo:feature-raw-image-uploads` and
`ghcr.io/cbellee/resize:feature-raw-image-uploads` in a separate test deployment.
The moving tags identify the latest published build per repository, not a
coordinated release; use full commit tags or image digests for repeatable tests.
The image digest is recorded in the GitHub Actions run summary. Record it
alongside the photo/resize image digests for production deployments. Sanitised
branch aliases can collide; digests identify exact builds.
This container workflow publishes images only; it does not deploy the SPA.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh
