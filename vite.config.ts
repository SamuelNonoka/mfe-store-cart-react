import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { federation } from "@module-federation/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const publicUrl = env.PUBLIC_URL || "http://localhost:3002";

  return {
    base: publicUrl, // assets do remote sempre com URL absoluta
    server: { port: 3002, origin: publicUrl, cors: true },
    preview: { port: 3002, cors: true },
    plugins: [
      react(),
      tailwindcss(),
      federation({
        name: "mfe_store_cart_react",
        filename: "remoteEntry.js",
        manifest: true,
        exposes: { "./mount": "./src/mount.tsx" },
        shared: {
          react: { singleton: true },
          "react-dom": { singleton: true },
        },
      }),
    ],
    build: { target: "chrome89" },
  };
});
