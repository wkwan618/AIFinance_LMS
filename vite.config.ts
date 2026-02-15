import devServer from '@hono/vite-dev-server'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  if (mode === 'production') {
    return {
      publicDir: 'public',
      build: {
        outDir: 'dist',
        ssr: 'src/serve.ts',
        rollupOptions: {
          output: {
            entryFileNames: 'index.js',
          }
        }
      }
    }
  }

  return {
    plugins: [
      devServer({
        entry: 'src/index.tsx'
      })
    ],
    publicDir: 'public',
    server: {
      host: '0.0.0.0',
      port: 5000,
      allowedHosts: true
    }
  }
})
