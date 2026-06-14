import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// 离线版:数据已打包进前端,不再需要后端,也不需要 /api 代理。
// base: "./" —— 让构建产物使用相对路径,Capacitor 的 WebView 才能用 file:// 正常加载。
export default defineConfig({
  base: "./",
  plugins: [vue()],
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
