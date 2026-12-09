import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

export default defineConfig({
  plugins: [react(), svgr()],
  resolve: {
    alias: {
      "@web": path.resolve(__dirname, "src"),
      "@shared": path.resolve(__dirname, "../../packages/shared"),
      assets: path.resolve(__dirname, "../../packages/shared/assets"),
    },
  },
  define: {
    "process.env.EXPO_PUBLIC_API_URL": JSON.stringify(
      process.env.VITE_API_URL || process.env.EXPO_PUBLIC_API_URL || "",
    ),
  },
});
