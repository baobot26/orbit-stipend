import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

for (const file of ["Orbit-Stipend.mp4", "Orbit-Stipend.en.srt"]) {
  copyFileSync(file, "dist/" + file);
}
const subtitles = readFileSync("Orbit-Stipend.en.srt", "utf8")
  .replace(/\r\n/g, "\n")
  .replace(/(\d\d:\d\d:\d\d),(\d{3})/g, "$1.$2");
writeFileSync("dist/captions.vtt", "WEBVTT\n\n" + subtitles);
