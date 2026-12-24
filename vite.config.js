import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import portfolioCmsPlugin from './vite-plugin-portfolio-cms.js'

export default defineConfig({
  base: '/portfolio/',
  plugins: [react(), portfolioCmsPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          'react-three': ['@react-three/fiber', '@react-three/drei'],
          framer: ['framer-motion'],
          gsap: ['gsap'],
        },
      },
    },
  },
})
