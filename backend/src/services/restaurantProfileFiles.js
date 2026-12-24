import { randomUUID } from "node:crypto";
import { mkdir, open, unlink } from "node:fs/promises";
import path from "node:path";

const uploadDirectory = "uploads/restaurants";
const uploadPrefix = `/${uploadDirectory}/`;
const fileTypes = [
  { mime: "image/jpeg", ext: "jpg", matches: (data) => data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) },
  { mime: "image/png", ext: "png", matches: (data) => data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) },
  { mime: "image/webp", ext: "webp", matches: (data) => data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP" },
  { mime: "image/gif", ext: "gif", matches: (data) => /^GIF8[79]a$/.test(data.toString("ascii", 0, 6)) },
  { mime: "application/pdf", ext: "pdf", matches: (data) => /^%PDF-\d\.\d/.test(data.toString("latin1", 0, 8)) && /%%EOF\s*$/.test(data.toString("latin1", Math.max(0, data.length - 1024))) },
];

export function profileFileExtension(file, allowPdf) {
  return fileTypes.find(({ mime, matches }) =>
    (allowPdf || mime !== "application/pdf") && mime === file.mimetype && matches(file.buffer),
  )?.ext;
}

export async function saveProfileFile(file, extension, pendingFiles) {
  await mkdir(uploadDirectory, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  const url = uploadPrefix + filename;
  const handle = await open(path.join(uploadDirectory, filename), "wx");
  pendingFiles.push(url);
  try {
    await handle.writeFile(file.buffer);
  } finally {
    await handle.close();
  }
  return url;
}

export async function removeProfileFiles(urls) {
  for (const url of urls) {
    if (!url?.startsWith(uploadPrefix)) continue;
    const filename = url.slice(uploadPrefix.length);
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif|pdf)$/.test(filename)) continue;
    try {
      await unlink(path.join(uploadDirectory, filename));
    } catch (error) {
      if (error.code !== "ENOENT") console.error("Unable to remove profile file:", error);
    }
  }
}
