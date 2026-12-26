import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
import { vfs } from "@/lib/utils/virtual-file-system";
import { readIconPackJson } from "./readIconPackJson";

export function isValidIconPack(files: VirtualDirectory): boolean {
  if (!vfs.isFile(vfs.find(files, "automatics-child-mod"))) return false;
  try {
    readIconPackJson(files);
    return true;
  } catch {
    return false;
  }
}
