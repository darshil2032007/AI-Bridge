/**
 * Custom build script that compiles:
 * 1. Popup (React app) as ES modules
 * 2. Background + Content scripts as IIFE (self-contained, no imports)
 */
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { resolve, dirname } from "path";
import { copyFileSync, mkdirSync, readdirSync } from "fs";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const copyPlugin = {
  name: "copy-assets",
  closeBundle() {
    copyFileSync("manifest.json", "dist/manifest.json");
    mkdirSync("dist/icons", { recursive: true });
    readdirSync("public/icons").forEach((f) =>
      copyFileSync(`public/icons/${f}`, `dist/icons/${f}`)
    );
    console.log("✓ manifest.json + icons copied");
  },
};

// ── Step 1: Popup (React) ────────────────────────────────────────────────────
console.log("\n📦 Building popup...");
await build({
  configFile: false,
  plugins: [react(), copyPlugin],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "chrome112",
    rollupOptions: {
      input: { popup: resolve(__dirname, "popup.html") },
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
  },
  resolve: { alias: { "@": resolve(__dirname, "src") } },
});

// ── Step 2: Background service worker (IIFE) ────────────────────────────────
console.log("\n📦 Building background service worker...");
await build({
  configFile: false,
  plugins: [],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    target: "chrome112",
    lib: {
      entry: resolve(__dirname, "src/background/background.ts"),
      formats: ["iife"],
      name: "background",
      fileName: () => "background.js",
    },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  resolve: { alias: { "@": resolve(__dirname, "src") } },
});

// ── Step 3: Content scripts (each as IIFE) ───────────────────────────────────
const scripts = ["chatgpt", "claude", "gemini", "perplexity", "grok"];
for (const name of scripts) {
  console.log(`\n📦 Building content script: ${name}...`);
  await build({
    configFile: false,
    plugins: [],
    build: {
      outDir: "dist/content",
      emptyOutDir: false,
      target: "chrome112",
      lib: {
        entry: resolve(__dirname, `src/content/${name}.ts`),
        formats: ["iife"],
        name,
        fileName: () => `${name}.js`,
      },
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
    resolve: { alias: { "@": resolve(__dirname, "src") } },
  });
}

console.log("\n✅ Build complete! Load the dist/ folder in Chrome.");
