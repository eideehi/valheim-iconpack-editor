import type { VirtualDirectory, VirtualFile } from "@/lib/utils/virtual-file-system";
import { vfs } from "@/lib/utils/virtual-file-system";

export function getIconPackJson(files: VirtualDirectory): VirtualFile {
  const json = vfs.find(files, "Textures/custom-map-icon.json");
  if (!vfs.isFile(json)) throw new Error("Missing icon pack JSON");
  return json;
}
