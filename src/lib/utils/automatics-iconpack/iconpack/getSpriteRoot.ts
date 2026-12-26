import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
import { vfs } from "@/lib/utils/virtual-file-system";

export function getSpriteRoot(files: VirtualDirectory): Nullable<VirtualDirectory> {
  const node = vfs.find(files, "Textures");
  return vfs.isDirectory(node) ? node : null;
}
