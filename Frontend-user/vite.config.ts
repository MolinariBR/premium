import type { UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { vitePrerenderPlugin } from "vite-prerender-plugin";
import * as path from "node:path";

function unrefPrerenderHandles() {
  return {
    name: 'unref-prerender-handles',
    apply: 'build' as const,
    closeBundle() {
      const getActiveHandles = (process as unknown as {
        _getActiveHandles?: () => Array<{ unref?: () => void }>
      })._getActiveHandles

      for (const handle of getActiveHandles?.() ?? []) {
        handle.unref?.()
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  let build: UserConfig['build'], define: UserConfig['define']

  if (mode === 'development') {
    build = {
      minify: false,
      sourcemap: true,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
    }

    define = {
      'process.env.NODE_ENV': '"development"',
      '__DEV__': 'true',
    }
  }

  return {
    plugins: [
      react(),
      vitePrerenderPlugin({
        renderTarget: '#root',
        prerenderScript: path.resolve(__dirname, 'src/prerender.tsx'),
      }),
      unrefPrerenderHandles(),
    ],
    build,
    define,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
      dedupe: ['react', 'react-dom', '@openuidev/react-headless'],
    },
    server: {
      watch: {
        usePolling: true,
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  }
})
