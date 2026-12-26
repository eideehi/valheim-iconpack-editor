import type { AutomaticsIconPackJson, AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
import { removeSpriteFile } from "./removeSpriteFile";
import { writeIconPackJson } from "./writeIconPackJson";

export function removeJsonEntry(
  files: VirtualDirectory,
  json: AutomaticsIconPackJson,
  entry: AutomaticsJsonEntry
): AutomaticsIconPackJson {
  if (!json.includes(entry)) return json;
  const remaining = json.filter((other) => other !== entry);
  writeIconPackJson(files, remaining);
  removeSpriteFile(files, entry, remaining);
  return remaining;
}
