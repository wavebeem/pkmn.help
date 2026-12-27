import { Plugin } from "vite";
import { $ } from "execa";

const run = $({ stdout: "inherit" });

export function buildStatic(): Plugin {
  return {
    name: "generate-static",
    async buildStart(_options) {
      await run`npm run generate-static`;
    },
  };
}
