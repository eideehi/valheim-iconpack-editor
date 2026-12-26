import type { AutomaticsIconPackJson, AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
import { vfs } from "@/lib/utils/virtual-file-system";
import { getSpriteRoot } from "./getSpriteRoot";
import { getSpriteFile } from "./getSpriteFile";

export function removeSpriteFile(
  files: VirtualDirectory,
  entry: AutomaticsJsonEntry,
  remaining: AutomaticsIconPackJson
): void {
  const file = getSpriteFile(files, entry);
  if (!file || remaining.some((other) => getSpriteFile(files, other) === file)) return;

  const parent = file.parent;
  vfs.remove(file);
  if (parent && parent !== getSpriteRoot(files) && !parent.files.length) vfs.remove(parent);
}
