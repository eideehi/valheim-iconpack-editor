<script lang="ts">
  import type { AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
  import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
  import type { IconPackEditorContext } from "#/content/iconpack-editor/context";
  import { getContext, onDestroy } from "svelte";
  import _ from "~lodash";
  import { t } from "@/lib/i18n";
  import { iconpack } from "@/lib/utils/automatics-iconpack";
  import { iconPackEditorContextKey } from "#/content/iconpack-editor/context";

  export let files: VirtualDirectory;
  export let entry: AutomaticsJsonEntry;
  export let selected = false;

  const { openEntry } = getContext<IconPackEditorContext>(iconPackEditorContextKey);

  let name: string;
  let level: number;

  let url = "";
  let data: ArrayBuffer | undefined;
  $: updateUrl(files, entry);

  function updateUrl(files: VirtualDirectory, entry: AutomaticsJsonEntry): void {
    const icon = iconpack.getSpriteFile(files, entry);
    if (data === icon?.data) return;
    data = icon?.data;
    if (url) URL.revokeObjectURL(url);
    url = icon != null ? URL.createObjectURL(new Blob([icon.data], { type: icon.mimeType })) : "";
  }

  onDestroy(() => {
    if (url) URL.revokeObjectURL(url);
  });

  $: {
    name = entry.target.name;
    level = _.get(entry.target, "metadata.level", 0);
  }
</script>

<button
  class="entry"
  aria-current={selected ? "true" : undefined}
  on:click={() => openEntry(entry)}
>
  {#if url}
    <img class="icon" src={url} loading="lazy" alt="" />
  {/if}
  <span>{name}</span>
  {#if level > 0}
    <span>{$t("json-view.entry.level", { level })}</span>
  {/if}
</button>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .entry {
    @apply flex items-center gap-2.5;
  }

  .icon {
    @apply h-[32px] w-[32px] border border-light;
  }
</style>
