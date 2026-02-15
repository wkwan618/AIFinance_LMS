import devServer from '@hono/vite-dev-server'
import build from '@hono/vite-build/node'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  if (mode === 'production') {
    return {
      plugins: [
        build({
          entry: 'src/index.tsx',
          port: 5000,
        })
      ],
      publicDir: 'public',
      build: {
        outDir: 'dist',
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
