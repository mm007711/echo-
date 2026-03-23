import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react({
    // 禁用快速刷新，可能有助于解决变量提升问题
    fastRefresh: false,
    // 使用更简单的Babel配置
    babel: {
      assumptions: {
        // 禁用可能导致问题的假设
        constantReexports: false,
        enumerableModuleMeta: false,
        noIncompleteNsImportDetection: false,
      }
    }
  })],
  base: './', // 这一行非常重要，它确保打包后的资源走相对路径
  build: {
    // 禁用最小化以更容易调试
    minify: false,
    // 生成sourcemap以便调试
    sourcemap: true,
    // 禁用代码分割，可能有助于解决变量顺序问题
    rollupOptions: {
      output: {
        manualChunks: undefined,
        // 确保变量顺序正确
        hoistTransitiveImports: false
      }
    }
  }
})
