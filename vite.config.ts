import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// The built site is served from https://hatimotaku.github.io/Spaceproduction-final/,
// so production builds need that base path; local dev stays at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Spaceproduction-final/' : '/',
  plugins: [react(), tailwindcss()],
}))
