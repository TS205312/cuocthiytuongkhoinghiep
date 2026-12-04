import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.chamviet.app",
  appName: "Chạm Việt",
  webDir: "out",
  server: {
    url: process.env.CAPACITOR_SERVER_URL ?? "https://YOUR-DEPLOYED-DOMAIN",
    cleartext: process.env.CAPACITOR_SERVER_URL?.startsWith("http://") ?? false,
  },
};

export default config;
