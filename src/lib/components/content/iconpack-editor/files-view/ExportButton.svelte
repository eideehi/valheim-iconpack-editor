<script lang="ts">
  import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
  import { t } from "@/lib/i18n";
  import { vfs } from "@/lib/utils/virtual-file-system";
  import type { ConfirmDialogApi } from "@/lib/store/modal";
  import ConfirmDialog from "#/modal/ConfirmDialog.svelte";
  import Icon from "~icons/mdi/download";

  export let files: VirtualDirectory;

  export let dirty: boolean;
  let dialog: ConfirmDialogApi;
  let exporting = false;
  let download: HTMLAnchorElement;

  async function exportIconPack(): Promise<void> {
    if (!download || exporting) return;
    exporting = true;
    try {
      if (
        dirty &&
        !(await dialog.ask($t("iconpack-editor.confirm.export"), {
          confirmLabel: $t("iconpack-editor.export"),
        }))
      )
        return;
      const value = await vfs.zip(files);
      const url = URL.createObjectURL(value);
      download.href = url;
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 40_000);
    } catch {
      await dialog.ask($t("iconpack-editor.error.export"), { cancelable: false });
    } finally {
      exporting = false;
    }
  }
</script>

<ConfirmDialog bind:this={dialog} />

<div class="export-iconpack">
  <button on:click={exportIconPack} aria-disabled={exporting}>
    <Icon />
    <span>{$t("iconpack-editor.export")}</span>
  </button>
  <a
    bind:this={download}
    class="download"
    aria-hidden="true"
    download="{files.name}.zip"
    href="#download"
    tabindex="-1"
  >
    dummy
  </a>
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .export-iconpack > button {
    @apply flex items-center gap-2 rounded-sm border border-base-color px-3 py-1 text-sm font-bold whitespace-nowrap;
  }

  .export-iconpack > button:hover {
    @apply bg-dark;
  }

  .export-iconpack > button[aria-disabled="true"] {
    @apply cursor-wait opacity-50;
  }

  .download {
    @apply absolute -top-[128px] -left-[128px];
  }
</style>
