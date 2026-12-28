/* eslint-disable no-console */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execa } from "execa";
import pMap from "p-map";
import sharp, { type Sharp } from "sharp";

type Transform = (img: Sharp) => Sharp;
type Variant = [dir: string, ext: string, transform: Transform];
type Task = { dest: string; transform: Transform };

const imgSrc = "pokedex-img";
const imgDest = "public/img";
const cryDir = "public/cry";

// The default (80) is just slightly noticeably degrading the quality. 90 feels
// indistinguishable from 100, but has a much better file size.
const variants: Variant[] = [
  ["256", "webp", (s) => s.resize(256).webp({ quality: 90 })],
  ["512", "webp", (s) => s.webp({ quality: 90 })],
];

async function exists(file: string) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

export async function optimizeImages({ force = false } = {}): Promise<void> {
  // sharp internally parallelizes work, so intentionally go lower here
  const concurrency = Math.max(1, Math.floor(os.availableParallelism() / 2));

  await fs.mkdir(path.join(imgDest, "256"), { recursive: true });
  await fs.mkdir(path.join(imgDest, "512"), { recursive: true });

  await pMap(
    fs.glob("*.png", { cwd: imgSrc }),
    async (file) => {
      const { name } = path.parse(file);
      const src = path.join(imgSrc, file);

      const pending: Task[] = [];
      for (const [dir, ext, transform] of variants) {
        const dest = path.join(imgDest, dir, `${name}.${ext}`);
        if (force || !(await exists(dest))) {
          pending.push({ dest, transform });
        }
      }

      if (pending.length === 0) {
        return;
      }

      console.log(`Optimizing ${src}...`);
      const source = sharp(src);
      await Promise.all(
        pending.map(async ({ dest, transform }) => {
          return await transform(source.clone()).toFile(dest);
        }),
      );
    },
    { concurrency },
  );
}

export async function convertAudio({ force = false } = {}): Promise<void> {
  await fs.mkdir(cryDir, { recursive: true });

  await pMap(
    fs.glob("*.ogg", { cwd: cryDir }),
    async (file) => {
      const src = path.join(cryDir, file);
      const dest = path.join(cryDir, `${path.parse(file).name}.m4a`);
      if (!force && (await exists(dest))) return;

      console.log("Converting", `${src}...`);
      await execa("ffmpeg", [
        "-v",
        "error",
        "-y",
        "-i",
        src,
        "-vn",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        dest,
      ]);
    },
    { concurrency: os.availableParallelism() },
  );
}
