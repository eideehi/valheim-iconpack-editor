import type {
  VirtualDirectory,
  VirtualFile,
  VirtualFileSystemNode,
} from "@/lib/utils/virtual-file-system";
import { path, vfs } from "@/lib/utils/virtual-file-system";
import { getSpriteRoot } from "./getSpriteRoot";

// Resolve before writing so a file can never take the place of a directory or vice versa.
export function spriteDestination(files: VirtualDirectory, filename: string, sprite: VirtualFile) {
  const segments = path.segments(filename);
  if (
    !/^.+\.png$/i.test(sprite.name) ||
    segments.at(-1) !== sprite.name ||
    segments.some((name) => /[<>:"|?*]|[. ]$/.test(name))
  )
    return null;
  let parent = getSpriteRoot(files);
  if (!parent) return null;
  for (const [index, name] of segments.entries()) {
    const lower = name.toLowerCase();
    const node: Nullable<VirtualFileSystemNode> = parent.files.find(
      (child) => child.name.toLowerCase() === lower
    );
    if (!node) return { existing: null };
    if (node.name !== name) return null;
    if (index === segments.length - 1) return vfs.isFile(node) ? { existing: node } : null;
    if (!vfs.isDirectory(node)) return null;
    parent = node;
  }
  return null;
}

export function addSpriteFile(
  files: VirtualDirectory,
  filename: string,
  sprite: VirtualFile
): void {
  let parent = getSpriteRoot(files);
  if (!parent) throw new Error("Missing Textures directory");
  for (const name of path.segments(filename).slice(0, -1)) {
    const child: Nullable<VirtualFileSystemNode> = vfs.find(parent, name);
    parent = vfs.isDirectory(child) ? child : vfs.newDirectory({ parent, name });
  }
  vfs.newFile({ parent, name: sprite.name, data: sprite.data, mimeType: sprite.mimeType });
}
