import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 4000,
    proxy: {
      '/auth': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/users': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/categories': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/books': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/borrow': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/return': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/stats': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/seed': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

