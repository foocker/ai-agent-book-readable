import { cp, mkdir } from 'node:fs/promises';

// The Markdown and figures at the repository root remain the single source.
await mkdir(new URL('../public/', import.meta.url), { recursive: true });
await cp(new URL('../../images/', import.meta.url), new URL('../public/images/', import.meta.url), { recursive: true });
