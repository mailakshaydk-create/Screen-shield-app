import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative stier, så dist/ virker både på et domæne og i en undermappe.
  base: './',
  plugins: [react(), tailwindcss()]
})
