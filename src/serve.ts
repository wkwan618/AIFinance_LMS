import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import app from './index'

app.use('/static/*', serveStatic({ root: './dist' }))

const port = parseInt(process.env.PORT || '5000', 10)

serve({
  fetch: app.fetch,
  port,
  hostname: '0.0.0.0',
}, (info) => {
  console.log(`Server running on http://${info.address}:${info.port}`)
})
