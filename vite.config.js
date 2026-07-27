import { defineConfig } from 'vite'

export default defineConfig({
  // Serve the project root as-is
  root: '.',
  // Make the frames folder available as static assets
  publicDir: 'public',
  server: {
    port: 3000,
    host: true,
    open: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})
