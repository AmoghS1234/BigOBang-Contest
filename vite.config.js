import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '')
  
  return {
    plugins: [react()],
    server: {
      // Proxy /api calls to the Node.js verification server during development.
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
        // Proxy Judge0 to bypass CORS from ngrok/local dev
        '/judge0-bypass': {
          target: env.VITE_JUDGE0_URL || 'http://localhost:2358',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/judge0-bypass/, '')
        }
      },
    },
  }
})
