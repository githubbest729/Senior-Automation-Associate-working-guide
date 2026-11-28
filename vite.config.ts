import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
const pkg = JSON.parse(readFileSync('./package.json', 'utf8'))
const build = Date.now().toString(36)
// Stamps a unique cache name into dist/sw.js so each deployment replaces the old cache.
export default defineConfig({
  base: '/Senior-Automation-Associate-working-guide/',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [react(), { name: 'sw-version', apply: 'build', closeBundle() { const f = 'dist/sw.js'; writeFileSync(f, readFileSync(f, 'utf8').replace('__BUILD__', build)) } }]
})
