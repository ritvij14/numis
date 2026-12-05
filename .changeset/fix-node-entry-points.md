---
"numis": patch
---

Fix loading numis in Node.js: `import` no longer fails with `ERR_MODULE_NOT_FOUND` and `require` no longer fails with `exports is not defined`. TypeScript projects using `moduleResolution: NodeNext` now get real types (#34).
