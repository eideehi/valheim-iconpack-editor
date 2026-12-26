import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
import JSZip from "jszip";
import { MimeType, vfs, path } from "@/lib/utils/virtual-file-system";
import { isValidIconPack } from "./isValidIconPack";

export async function loadIconPack(
  data: Promise<ArrayBuffer>,
  filename: string
): Promise<Nullable<VirtualDirectory>> {
  const zip = await JSZip.loadAsync(data);
  const name = filename.replace(/\.zip$/i, "").trim();
  const root = vfs.newDirectory({ name: !name || /^\.+$/.test(name) ? "IconPack" : name });
  const queue: Array<() => Promise<void>> = [];

  // Build each directory once. Only the contents depend on asynchronous reads.
  zip.forEach((relativePath, entry) => {
    const parts = path.segments(relativePath);
    if (isIgnoredEntry(parts) || !parts.length) return;
    let parent = root;
    for (const [i, name] of parts.entries()) {
      if (name === "." || name === "..") throw new Error("Invalid archive path");
      const existing = parent.files.find((node) => node.name === name);
      if (!entry.dir && i === parts.length - 1) {
        if (existing) throw new Error("Duplicate archive file");
        const { extension } = path.split(name);
        const file = vfs.newFile({ name, mimeType: MimeType.get(extension.toLowerCase()) });
        file.parent = parent;
        parent.files.push(file);
        queue.push(async () => {
          file.data = await entry.async("arraybuffer");
        });
      } else if (!existing) {
        parent = vfs.newDirectory({ parent, name });
      } else if (vfs.isDirectory(existing)) {
        parent = existing;
      } else {
        throw new Error("Archive file conflicts with a directory");
      }
    }
  });
  await Promise.all(queue.map((read) => read()));
  const first = root.files[0];
  const dir = root.files.length === 1 && vfs.isDirectory(first) ? first : root;
  dir.parent = null;
  return isValidIconPack(dir) ? dir : null;
}

function isIgnoredEntry(segments: string[]): boolean {
  return segments[0] === "__MACOSX" || segments[segments.length - 1] === ".DS_Store";
}
