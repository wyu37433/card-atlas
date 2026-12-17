import { defineConfig } from "vite";
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith("/profiles.json") || id.endsWith("/directory.json"))
            return "catalog";
        },
      },
    },
  },
});
