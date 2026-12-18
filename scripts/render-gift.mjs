// Rebuild transparent fallback art from the very same pose used by the website.
// Run from the project root with Playwright Chromium available.
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import ts from "typescript";

const source = await readFile("components/hero/gift-scene.ts", "utf8");
const scene = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const directory = await mkdtemp(join(tmpdir(), "tinybox-frames-"));
const browser = await chromium.launch({args: ["--enable-unsafe-swiftshader"]});
try {
  const page = await browser.newPage();
  await page.route("**/*", route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/") return route.fulfill({
      contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>`,
    });
    if (pathname === "/scene.js") return route.fulfill({ contentType: "text/javascript", body: scene.outputText });
    return route.fulfill({path: resolve((pathname.startsWith("/three/") ? "node_modules" : "public") + pathname)});
  });
  await page.goto("http://gift.local/");
  await page.exposeFunction("saveFrame", (i, data) =>
    writeFile(join(directory, i + ".png"), Buffer.from(data, "base64")));
  const frames = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    const { createGiftScene } = await import("/scene.js");
    const stage = await createGiftScene(canvas);
    const images = [];
    for (const t of [0, 3.2]) {
      stage.resize(1680, 1200);
      stage.frame(t);
      images.push(canvas.toDataURL("image/webp", .85).split(",")[1]);
      stage.resize(756, 540);
      stage.frame(t);
      images.push(canvas.toDataURL("image/webp", .83).split(",")[1]);
    }
    // Encode an inexpensive foreground animation from the real 3D timeline for phones.
    const film = document.createElement("canvas");
    film.width = 840;
    film.height = 600;
    const ctx = film.getContext("2d");
    const light = ctx.createRadialGradient(420, 294, 0, 420, 294, 420);
    light.addColorStop(0, "#9c4257");
    light.addColorStop(1, "#56162d");
    ctx.fillStyle = light;
    stage.resize(film.width, film.height);
    for (let i = 0; i < 60; i++) {
      stage.frame(i / 24);
      ctx.fillRect(0, 0, film.width, film.height);
      ctx.drawImage(canvas, 0, 0);
      await window.saveFrame(i, film.toDataURL().split(",")[1]);
    }
    stage.dispose();
    return images;
  });
  for (const [i, name] of ["wrapped", "wrapped-small", "unwrapped", "unwrapped-small"].entries()) {
    await writeFile(`public/studio/${name}.webp`, Buffer.from(frames[i], "base64"));
  }
  execFileSync("ffmpeg", ["-v", "error", "-framerate", "24", "-i", join(directory, "%d.png"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "21", "-movflags", "+faststart",
    "-an", "-y", "public/studio/opening.mp4"]);
  if (process.env.GIFT_STORYBOARD) {
    execFileSync("magick", ["montage", ...[0, 16, 20, 24, 29, 34, 38, 42, 46, 50, 54, 59].map(i => join(directory, i + ".png")),
      "-background", "#5c1b2f", "-tile", "3x4", "-geometry", "285x204+4+4", process.env.GIFT_STORYBOARD]);
  }
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
