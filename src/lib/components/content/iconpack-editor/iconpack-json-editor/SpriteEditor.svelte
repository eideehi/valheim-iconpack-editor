<script lang="ts">
  import type { AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
  import type { VirtualFile } from "@/lib/utils/virtual-file-system";
  import type { ImageFileData } from "#/widget/forms/ImageFile.svelte";
  import { t } from "@/lib/i18n";
  import { vfs, path } from "@/lib/utils/virtual-file-system";
  import ImageFile from "#/widget/forms/ImageFile.svelte";

  export let entry: AutomaticsJsonEntry;
  export let spriteFile: Nullable<VirtualFile>;

  export let ready = false;
  export let pending = false;

  const initialFile = spriteFile;
  const initialDirectory = path.segments(entry.sprite.file).slice(0, -1).join("/");

  function onImageChanged(
    event: CustomEvent<{ directory: string; image: Nullable<ImageFileData> }>
  ): void {
    const { directory, image } = event.detail;
    if (image == null) {
      spriteFile = null;
      entry.sprite = {
        ...entry.sprite,
        file: "",
        width: 0,
        height: 0,
      };
    } else {
      const { name, type, data, dimension } = image;
      const segments = path.segments(directory);
      spriteFile = vfs.newFile({
        parent: segments.length > 0 ? vfs.newDirectory(segments.join("/")) : null,
        name,
        mimeType: type,
        data,
      });
      entry.sprite = {
        ...entry.sprite,
        file: path.get(spriteFile),
        width: dimension.width,
        height: dimension.height,
      };
    }
  }
</script>

<div class="sprite-editor">
  <ImageFile
    {initialFile}
    {initialDirectory}
    bind:pending
    bind:ready
    label={$t("iconpack-editor.icon.label")}
    on:change={onImageChanged}
    options={{ required: true, help: $t("iconpack-editor.icon.help") }}
  />
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .sprite-editor {
    @apply flex flex-col gap-2.5;
  }
</style>
