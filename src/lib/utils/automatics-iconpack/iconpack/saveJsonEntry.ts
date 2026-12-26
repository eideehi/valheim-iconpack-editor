import type { AutomaticsIconPackJson, AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
import type { VirtualDirectory, VirtualFile } from "@/lib/utils/virtual-file-system";
import _ from "~lodash";
import { addSpriteFile, spriteDestination } from "./addSpriteFile";
import { getSpriteFile } from "./getSpriteFile";
import { isTargetEqual } from "./isTargetEqual";
import { removeSpriteFile } from "./removeSpriteFile";
import { writeIconPackJson } from "./writeIconPackJson";

function isSameData(a: ArrayBuffer, b: ArrayBuffer): boolean {
  if (a === b) return true;
  if (a.byteLength !== b.byteLength) return false;
  const bytes = new Uint8Array(b);
  return new Uint8Array(a).every((value, i) => value === bytes[i]);
}

type SaveResult =
  | { error: "target-conflict" | "sprite-conflict" | "path"; conflict?: AutomaticsJsonEntry }
  | { json: AutomaticsIconPackJson; saved: AutomaticsJsonEntry };

export function saveJsonEntry(
  files: VirtualDirectory,
  json: AutomaticsIconPackJson,
  entry: AutomaticsJsonEntry,
  sprite: VirtualFile,
  editing: Nullable<AutomaticsJsonEntry>
): SaveResult {
  if (!editing && json.some(isTargetEqual(entry)))
    return { error: "target-conflict", conflict: entry };
  // An unchanged file already belongs to the pack. Validate paths only for new writes.
  const destination =
    getSpriteFile(files, entry) === sprite
      ? { existing: sprite }
      : spriteDestination(files, entry.sprite.file, sprite);
  if (!destination) return { error: "path" };
  const { existing } = destination;
  const replace = !existing || !isSameData(existing.data, sprite.data);
  if (existing && replace) {
    const conflict = json.find(
      (other) => other !== editing && getSpriteFile(files, other) === existing
    );
    if (conflict) return { error: "sprite-conflict", conflict };
    if (!editing || getSpriteFile(files, editing) !== existing) return { error: "path" };
  }

  const saved = _.cloneDeep(entry);
  const next = editing
    ? json.map((other) => (other === editing ? saved : other))
    : [...json, saved];
  writeIconPackJson(files, next);
  if (editing) removeSpriteFile(files, editing, next);
  if (replace) addSpriteFile(files, entry.sprite.file, sprite);
  return { json: next, saved };
}
