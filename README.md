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

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh
