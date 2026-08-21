import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Scan only from the root entry — avoids picking up old CRA backup files
    entries: ["index.html"],
    // Handle old .js files that still contain JSX syntax
    esbuildOptions: {
      loader: {
        ".js": "jsx",
      },
    },
  },
});
