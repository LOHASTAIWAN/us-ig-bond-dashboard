import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const isSingleFile = mode === 'singlefile';

  return {
    base: './',
    plugins: [react(), ...(isSingleFile ? [viteSingleFile()] : [])],
    build: {
      sourcemap: false,
      target: 'es2020',
    },
  };
});
