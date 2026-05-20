import { defineConfig } from "vitest/config";
import path from "path";

const src = path.resolve(__dirname, "src");

export default defineConfig({
  resolve: {
    alias: {
      "@shared"    : path.join(src, "shared"),
      "@core"      : path.join(src, "core"),
      "@modules"   : path.join(src, "modules"),
      "@gateways"  : path.join(src, "gateways"),
      "@config"    : path.join(src, "config"),
      "@utils"     : path.join(src, "shared/utils"),
      "@types"     : path.join(src, "shared/types"),
      "@constants" : path.join(src, "shared/constants"),
      "@errors"    : path.join(src, "shared/errors"),
      "@services"  : path.join(src, "shared/services"),
      "@middleware": path.join(src, "shared/middleware"),
      "@models"    : path.join(src, "shared/database/models"),
      "models"     : path.join(src, "models"),
    },
  },
  test: {
    globals     : true,
    environment : "node",
    testTimeout : 30000,
    hookTimeout : 30000,
    reporters   : ["verbose"],
    setupFiles  : ["tests/integration/setup.ts"],
    env         : { NODE_ENV: "development" },
  },
});
