<script lang="ts">
  import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
  import { onDestroy } from "svelte";
  import { nanoid } from "nanoid";
  import { t } from "@/lib/i18n";
  import { iconpack } from "@/lib/utils/automatics-iconpack";
  import { MimeType } from "@/lib/utils/virtual-file-system";
  import Modal, { getModal } from "#/modal/Modal.svelte";

  export let files: VirtualDirectory;

  const id = nanoid();
  let error = "";
  let picker: HTMLInputElement;
  let request = 0;
  let loading = false;

  onDestroy(() => {
    request++;
  });

  async function loadIconPack(file: File): Promise<void> {
    const current = ++request;
    error = "";
    loading = true;
    try {
      if (!MimeType.isMatch("zip", file.type) && !/\.zip$/i.test(file.name)) {
        error = "forms.common.error.unsupported-file-format";
        return;
      }
      const loaded = await iconpack.loadIconPack(file.arrayBuffer(), file.name);
      if (current !== request) return;
      if (loaded) files = loaded;
      else error = "start-page.load-iconpack.failed-to-load-iconpack";
    } catch {
      if (current === request) error = "start-page.load-iconpack.failed-to-load-iconpack";
    } finally {
      if (current === request) loading = false;
    }
  }

  function onFileDrop(event: DragEvent): void {
    getModal(id)?.close();
    const file = event.dataTransfer?.files.item(0);
    if (file) void loadIconPack(file);
  }

  function onFileChange(): void {
    const file = picker.files?.item(0);
    picker.value = "";
    if (file) void loadIconPack(file);
  }

  function showDropZone(event: DragEvent): void {
    if (event.dataTransfer?.types.includes("Files")) getModal(id)?.open();
  }

  function closeDropZone(event: DragEvent): void {
    if (!event.relatedTarget) getModal(id)?.close();
  }
</script>

<svelte:body on:dragenter|preventDefault={showDropZone} />

<Modal {id} label={$t("start-page.load-iconpack.drop-to-load-iconpack")}>
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div
    class="drop-zone"
    on:dragleave={closeDropZone}
    on:dragover|preventDefault
    on:drop|preventDefault={onFileDrop}
  >
    <div class="message-wrapper pointer-events-none">
      <span class="caption">{$t("start-page.load-iconpack.drop-to-load-iconpack")}</span>
    </div>
  </div>
</Modal>

<div class="load-iconpack">
  <h2 class="caption">{$t("start-page.load-iconpack.description")}</h2>
  <div class="load-button-wrapper">
    <button class="load-button" type="button" aria-busy={loading} on:click={() => picker.click()}>
      {$t(loading ? "start-page.load-iconpack.loading" : "start-page.load-iconpack.load-iconpack")}
    </button>
    <input
      bind:this={picker}
      class="hidden"
      accept=".zip,application/zip"
      on:change={onFileChange}
      type="file"
    />
    {#if error}
      <span class="error" role="alert">{$t(error)}</span>
    {/if}
  </div>
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .drop-zone {
    @apply flex h-full w-full items-center justify-center;
  }

  .message-wrapper {
    @apply m-8 flex items-center justify-center rounded-sm border-2 border-dashed border-base-color bg-base-color px-16 py-8;
  }

  .load-iconpack {
    @apply flex flex-col gap-y-4;
  }

  .caption {
    @apply text-xl;
  }

  .load-button-wrapper {
    @apply flex flex-col gap-y-0.5;
  }

  .load-button {
    @apply flex cursor-pointer items-center justify-center gap-x-1 rounded-sm border-2 border-base-color px-2 py-1.5 font-bold text-base-color;
  }

  .load-button[aria-busy="true"] {
    cursor: progress;
  }

  .load-button:hover {
    @apply border-hover text-hover;
  }

  .load-button:focus {
    @apply border-ui-blue;
  }

  .error {
    @apply font-bold text-ui-red;
  }
</style>
