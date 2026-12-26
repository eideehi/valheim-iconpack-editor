import type { VirtualDirectory, VirtualFile } from "@/lib/utils/virtual-file-system";
import type { AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
import { vfs } from "@/lib/utils/virtual-file-system";
import { getSpriteRoot } from "./getSpriteRoot";

// Older packs can contain PNGs renamed without an extension.
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

export function getSpriteFile(
  files: VirtualDirectory,
  entry: AutomaticsJsonEntry
): Nullable<VirtualFile> {
  const textures = getSpriteRoot(files);
  if (textures == null) return;
  const exist = vfs.find(textures, entry.sprite.file);
  if (!vfs.isFile(exist)) return null;
  if (exist.name.toLowerCase().endsWith(".png")) return exist;
  const bytes = new Uint8Array(exist.data);
  return pngSignature.every((value, index) => bytes[index] === value) ? exist : null;
}
