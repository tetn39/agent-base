import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: { playground: 'index.html', preview: 'preview.html', landing: 'landing.html' },
    },
  },
});
