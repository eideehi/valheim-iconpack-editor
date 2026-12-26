<script context="module" lang="ts">
  export interface ImageFileData {
    name: string;
    type: string;
    data: ArrayBuffer;
    dimension: {
      width: number;
      height: number;
    };
  }
</script>

<script lang="ts">
  import { createEventDispatcher, onDestroy, onMount, tick } from "svelte";
  import { nanoid } from "nanoid";
  import { PNG } from "pngjs/browser";
  import _ from "~lodash";
  import { t } from "@/lib/i18n";
  import type { VirtualFile } from "@/lib/utils/virtual-file-system";
  import { MimeType } from "@/lib/utils/virtual-file-system";
  import { getModal } from "#/modal/Modal.svelte";
  import MarkdownDialogModal from "#/modal/MarkdownDialogModal.svelte";
  import CrossIcon from "~icons/mingcute/close-fill";
  import HelpIcon from "~icons/mingcute/question-line";

  export let label = "";
  export let initialFile: Nullable<VirtualFile>;
  export let initialDirectory: string;
  export let ready = false;
  export let pending = false;

  let directory = initialDirectory;
  let image: Nullable<ImageFileData> = null;
  let picker: HTMLInputElement;
  let choose: HTMLButtonElement;
  let request = 0;
  let loading = false;
  export let options: {
    required?: boolean;
    help?: string;
  } = {};

  const id = nanoid();
  const dispatch = createEventDispatcher();

  let url = "";
  $: ready = !loading && image != null;

  onMount(() => {
    if (initialFile) void loadImage(initialFile, true);
  });

  onDestroy(() => {
    request++;
    if (url) URL.revokeObjectURL(url);
  });

  let error = "";

  const setError = (msg: string) => {
    error = msg;
  };

  function dispatchChangeEvent(): void {
    dispatch("change", { directory, image });
  }

  async function loadImage(file: File | VirtualFile, initial = false): Promise<void> {
    const current = ++request;
    loading = true;
    pending = !initial;
    setError("");
    try {
      if (
        file instanceof File &&
        !MimeType.isMatch("png", file.type) &&
        !/\.png$/i.test(file.name)
      ) {
        throw new Error("Expected PNG");
      }
      const data = file instanceof File ? await file.arrayBuffer() : file.data;
      if (current !== request) return;
      const dimension = await new Promise<ImageFileData["dimension"]>((resolve, reject) => {
        new PNG({}).parse(data, (error, png) => {
          if (error) reject(new Error(String(error)));
          else resolve({ width: png.width, height: png.height });
        });
      });
      if (current !== request) return;
      const next = URL.createObjectURL(new Blob([data], { type: "image/png" }));
      if (url) URL.revokeObjectURL(url);
      url = next;
      const focusPreview = !image && choose === document.activeElement;
      image = { name: file.name, type: "image/png", data, dimension };
      if (!initial) dispatchChangeEvent();
      if (focusPreview) void tick().then(() => choose?.focus());
    } catch {
      if (current === request) setError("forms.common.error.unsupported-file-format");
    } finally {
      if (current === request) loading = pending = false;
    }
  }

  function onFileDrop(event: DragEvent): void {
    const file = event.dataTransfer?.files.item(0);
    if (file) void loadImage(file);
  }

  function onFileChange(): void {
    const file = picker.files?.item(0);
    picker.value = "";
    if (file) void loadImage(file);
  }

  function clear(): void {
    request++;
    void tick().then(() => choose?.focus());
    loading = pending = false;
    directory = "";
    image = null;
    URL.revokeObjectURL(url);
    url = "";
    setError(options.required ? "forms.common.error.required" : "");
    dispatchChangeEvent();
  }
</script>

<MarkdownDialogModal {id} markdown={options.help} />

<div class="image-file">
  {#if label}
    <div class="label-row">
      <span class="label">{label}</span>
      {#if options.required}
        <span class="required"> {$t("forms.common.required-mark")} </span>
      {/if}
    </div>
  {/if}
  <input
    class="hidden"
    bind:this={picker}
    accept="image/png,.png"
    on:change={onFileChange}
    type="file"
  />
  {#if loading}
    <span class="sr-only" role="status">{$t("forms.image-file.loading")}</span>
  {/if}
  <div
    role="group"
    aria-label={label}
    class="image-row"
    aria-busy={loading}
    on:dragover|preventDefault
    on:drop|preventDefault={onFileDrop}
  >
    {#if image == null}
      <div class="select-area">
        <span>{$t("forms.image-file.select-area.dnd-files-here-or")}</span>
        <button type="button" class="browse" bind:this={choose} on:click={() => picker.click()}>
          <span>{$t("forms.image-file.select-area.browse")}</span>
        </button>
      </div>
    {:else}
      <div class="image-data">
        <div class="preview-wrapper">
          <button
            type="button"
            class="clear-button"
            aria-label={$t("forms.image-file.remove")}
            title={$t("forms.image-file.remove")}
            on:click={clear}
          >
            <CrossIcon />
          </button>
          <button
            type="button"
            aria-label={$t("forms.image-file.replace")}
            class="preview"
            bind:this={choose}
            on:click={() => picker.click()}
            title={$t("forms.image-file.select-area.browse")}
          >
            <img src={url} alt={image.name} />
          </button>
        </div>

        <div class="data">
          <label class="data-entry sub-directory">
            <span>{$t("forms.image-file.image-data.sub-directory")}</span>
            <input
              type="text"
              value={directory}
              on:input={(event) => {
                directory = event.currentTarget.value;
                dispatchChangeEvent();
              }}
            />
          </label>
          <label class="data-entry filename">
            <span>{$t("forms.image-file.image-data.filename")}</span>
            <input
              type="text"
              value={image.name}
              on:input={(event) => {
                if (image) image.name = event.currentTarget.value;
                dispatchChangeEvent();
              }}
            />
          </label>
          <div class="data-entry width">
            <span>{$t("forms.image-file.image-data.width")}</span>
            <span>{_.get(image, ["dimension", "width"], "")}</span>
          </div>
          <div class="data-entry height">
            <span>{$t("forms.image-file.image-data.height")}</span>
            <span>{_.get(image, ["dimension", "height"], "")}</span>
          </div>
        </div>
      </div>
    {/if}
  </div>
  {#if error}
    <span class="error" role="alert">{$t(error)}</span>
  {/if}
  {#if options.help}
    <button
      type="button"
      class="help-button"
      aria-label={$t("forms.common.help")}
      title={$t("forms.common.help")}
      on:click={() => getModal(id)?.open()}
    >
      <HelpIcon />
    </button>
  {/if}
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .image-file {
    @apply relative flex flex-col gap-y-0.5;
  }

  .required {
    @apply text-lg font-bold text-ui-red;
  }

  .select-area {
    @apply rounded-sm border-2 border-dashed border-base-color px-8 py-8 text-center text-lg select-none;
  }

  .browse {
    @apply inline-block cursor-pointer rounded-sm bg-[#0064aa] px-3 py-1.5 font-bold text-white;
  }

  .browse:focus-visible {
    outline-color: rgb(var(--app-text-color));
  }

  .image-data {
    @apply relative flex gap-4 rounded-sm border-2 border-base-color;
  }

  .sub-directory > span {
    @apply cursor-pointer;
  }

  .preview-wrapper {
    @apply relative w-1/4 border-r-2 border-base-color pb-[25%];
  }

  .clear-button {
    @apply absolute top-1 right-1 z-10 cursor-pointer rounded-sm bg-base-color;
  }

  .preview {
    @apply absolute top-1/2 left-1/2 flex h-full w-full -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center;
  }

  .preview > img {
    @apply max-h-full max-w-full border border-light object-contain;
  }

  .data {
    @apply grid min-w-0 grow grid-cols-[max-content_minmax(0,1fr)] items-center gap-2 p-4;
  }

  .data-entry {
    @apply contents;
  }

  .data-entry > input {
    @apply min-w-0 rounded-sm border border-base-color px-2 py-1;
  }

  .error {
    @apply font-bold text-ui-red;
  }

  .help-button {
    @apply absolute top-0 right-0 text-xl opacity-50;
  }

  .image-file:hover > .help-button,
  .help-button:hover,
  .help-button:focus-visible {
    @apply opacity-100;
  }
</style>
