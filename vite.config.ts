import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { copyFileSync, mkdirSync, readdirSync } from "fs";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "copy-manifest-and-icons",
      closeBundle() {
        copyFileSync("manifest.json", "dist/manifest.json");
        mkdirSync("dist/icons", { recursive: true });
        readdirSync("public/icons").forEach((file) => {
          copyFileSync(`public/icons/${file}`, `dist/icons/${file}`);
        });
        console.log("✓ Copied manifest.json and icons to dist/");
      },
    },
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "chrome112",
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "popup.html"),
        background: resolve(__dirname, "src/background/background.ts"),
        chatgpt: resolve(__dirname, "src/content/chatgpt.ts"),
        claude: resolve(__dirname, "src/content/claude.ts"),
        gemini: resolve(__dirname, "src/content/gemini.ts"),
        perplexity: resolve(__dirname, "src/content/perplexity.ts"),
        grok: resolve(__dirname, "src/content/grok.ts"),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          const contentScripts = ["chatgpt", "claude", "gemini", "perplexity", "grok"];
          if (contentScripts.includes(chunkInfo.name)) {
            return "content/[name].js";
          }
          if (chunkInfo.name === "background") {
            return "background.js";
          }
          return "assets/[name]-[hash].js";
        },
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        // This is the key fix — inline everything so content scripts
        // are self-contained and don't rely on ES module imports
        inlineDynamicImports: false,
        format: "es",
      },
    },
    cssCodeSplit: false,
  },
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
});
