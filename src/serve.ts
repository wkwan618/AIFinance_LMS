import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import app from './index'

app.use('/static/*', serveStatic({ root: './dist' }))

serve({
  fetch: app.fetch,
  port: 5000,
  hostname: '0.0.0.0',
}, (info) => {
  console.log(`Server running on http://${info.address}:${info.port}`)
})
