import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  
  // Server configuration for development
  server: {
    port: 3000,
    host: true, // Allows external access
    strictPort: true, // Will throw error if port is occupied
    proxy: {
      // Proxy API requests to your backend
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
      // Proxy Ollama AI requests (if running on different port)
      '/ollama': {
        target: 'http://localhost:11434', // Default Ollama port
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/ollama/, ''),
      },
    },
  },
  
  // Preview server configuration (for production build preview)
  preview: {
    port: 3000,
    host: true,
    strictPort: true,
  },
  
  // Dependency optimization
  optimizeDeps: {
    include: [
      '@chakra-ui/react',
      '@emotion/react',
      '@emotion/styled',
      'framer-motion',
      'react-router-dom',
      'hoist-non-react-statics',
    ],
    exclude: ['lucide-react'],
  },
  
  // Build configuration
  build: {
    outDir: 'dist',
    sourcemap: true, // Helps with debugging
    chunkSizeWarningLimit: 1000, // Increase chunk size warning limit
  },
})