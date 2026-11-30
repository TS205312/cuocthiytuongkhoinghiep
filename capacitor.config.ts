import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.chamviet.app",
  appName: "Chạm Việt",
  webDir: "out",
  server: {
    url: "https://YOUR-DEPLOYED-DOMAIN",
    cleartext: false,
  },
};

export default config;