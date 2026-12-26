<script lang="ts">
  import { t } from "@/lib/i18n";
  import Modal, { getModal } from "#/modal/Modal.svelte";
  import CloseIcon from "~icons/mingcute/close-circle-line";

  export let id: string;
  export let label: string;

  let dialog: HTMLElement;

  function closeModal(): void {
    getModal(id)?.close();
  }

  function clickOutside(event: MouseEvent): void {
    if (dialog == null || !(event.target instanceof Node)) return;
    if (!dialog.contains(event.target)) {
      closeModal();
    }
  }
</script>

{#if id}
  <Modal {id} {label}>
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="outside" on:click={clickOutside}>
      <div bind:this={dialog} class="dialog">
        <button
          class="close-button"
          aria-label={$t("dialog.close")}
          title={$t("dialog.close")}
          on:click={closeModal}
        >
          <CloseIcon />
        </button>
        <div class="modal-content">
          <slot />
        </div>
      </div>
    </div>
  </Modal>
{/if}

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .outside {
    @apply flex h-full w-full items-center justify-center bg-black/10;
  }

  .dialog {
    @apply relative max-h-[95vh] w-[clamp(30rem,50vw,50rem)] max-w-[95vw] overflow-auto rounded-sm border-2 border-base-color bg-base-color px-10 py-6;
  }

  .close-button {
    @apply absolute top-1.5 right-1.5 text-2xl;
  }
</style>
