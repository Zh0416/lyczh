import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  base: '/lyczh/', // 关键配置：确保静态资源路径正确
  build: {
    outDir: 'dist',     // 构建输出目录
    assetsDir: 'assets', // 静态资源存放子目录
    emptyOutDir: true,  // 构建前清空输出目录
  }
})