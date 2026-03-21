import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'http'
import path from 'path'

type DevRequest = IncomingMessage & {
  body?: unknown
  url?: string
}

type DevResponse = ServerResponse<IncomingMessage> & {
  status: (code: number) => DevResponse
  json: (data: unknown) => DevResponse
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req: DevRequest, res: DevResponse, next: () => void) => {
        if (!req.url?.startsWith('/api/')) return next()

        // Parse JSON body
        const chunks: Buffer[] = []
        await new Promise<void>((resolve) => {
          req.on('data', (chunk: Buffer) => chunks.push(chunk))
          req.on('end', resolve)
        })
        req.body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}

        // Add Vercel-compatible res.status().json() API
        res.status = (code: number) => { res.statusCode = code; return res }
        res.json = (data: unknown) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
          return res
        }

        // Route to the matching handler in api/
        const handlerName = req.url.split('?')[0].replace('/api/', '')
        try {
          const mod = await server.ssrLoadModule(`/api/${handlerName}.ts`)
          await mod.default(req, res)
        } catch {
          next()
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load all .env vars (including non-VITE_ ones) into process.env for API handlers
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [react(), localApiPlugin()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  }
})
