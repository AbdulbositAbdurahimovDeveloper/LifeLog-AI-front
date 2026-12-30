// Created by: Abdulbosit
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Dev proxy qaysi backend'ga borishi: .env'dagi VITE_PROXY_TARGET (bo'sh bo'lsa localhost:8080)
  const target = loadEnv(mode, process.cwd(), '').VITE_PROXY_TARGET || 'http://localhost:8080'
  return {
    plugins: [react()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    build: {
      rolldownOptions: {
        // Ikkinchi kirish nuqtasi: /designs sahifasidagi "Hozirgi" namunasi
        input: ['index.html', 'designs-current.html'],
      },
    },
    server: {
      // ngrok orqali ochilganda Host sarlavhasi .ngrok-free.app / .ngrok.app bo'ladi
      allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'],
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          secure: true,
          // Brauzer API'ga o'z saytidan so'rov yuboradi (bir origin), shuning uchun backend CORS'i kerak emas:
          // ngrok manzili backend'ning WEB_ALLOWED_ORIGINS ro'yxatida bo'lmasa 403 bermasligi uchun Origin olib tashlanadi.
          configure: (proxy) => {
            proxy.on('proxyReq', (req) => req.removeHeader('origin'))
          },
        },
      },
    },
  }
})
