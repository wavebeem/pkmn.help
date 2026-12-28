/* eslint-disable no-console */
import fs from "node:fs/promises";
import path from "node:path";
import { $ } from "execa";
import pMap from "p-map";
import { availableParallelism } from "node:os";

const run = $({ stdio: "inherit" });

const crySrc = "public/cry";
const cryDest = "public/cry";

/**
 * Ogg codec inside the .ogg container is actually available in all browsers
 * circa March 2025. Let's keep M4A around a little bit longer just to be nice.
 *
 * https://caniuse.com/ogg-vorbis
 *
 * https://caniuse.com/aac
 *
 */
export async function convertFile(name: string): Promise<void> {
  const baseName = path.basename(name, ".ogg");
  const fullName = path.join(crySrc, name);
  const output = path.join(cryDest, `${baseName}.m4a`);
  console.log("Converting", name, "...");
  await run("ffmpeg", [
    // Suppress output
    "-v",
    "error",

    // Don't ask questions
    // "-y",

    // Don't overwrite files
    "-n",

    // Input file
    "-i",
    fullName,

    // Output file
    output,
  ]);
}

export async function convertAudio(): Promise<void> {
  let names = await fs.readdir(crySrc);
  names = names.filter((n) => n.endsWith(".ogg"));
  await pMap(names, convertFile, { concurrency: availableParallelism() });
}
