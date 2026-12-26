<script context="module" lang="ts">
  import type { ModalApi } from "#/modal/Modal.svelte";

  const modals: Record<string, ModalApi> = {};
  const openStack: string[] = [];

  export function getModal(id: string): Nullable<ModalApi> {
    return modals[id];
  }
</script>

<script lang="ts">
  import { onDestroy } from "svelte";
  import { modal } from "@/lib/store/modal";

  export let id = "";
  export let label: string;

  let container: HTMLDialogElement;
  let visible = false;
  let onCloseCallback: Nullable<Callback>;

  if (modals[id]) {
    modals[id].close();
  }

  function removeFromStack(): void {
    const index = openStack.lastIndexOf(id);
    if (index >= 0) openStack.splice(index, 1);
  }

  export function open(onClose?: Callback): void {
    if (visible) return;
    openStack.push(id);
    visible = true;
    modal.set("show");
    onCloseCallback = onClose;
  }

  export function close(): void {
    if (!visible) return;
    visible = false;
    container?.close();
    removeFromStack();
    modal.set(openStack.length ? "show" : "hidden");
    const callback = onCloseCallback;
    onCloseCallback = null;
    if (callback != null) {
      callback();
    }
  }

  modals[id] = { open, close };

  $: if (visible && container && !container.open) container.showModal();

  onDestroy(() => {
    close();
    delete modals[id];
  });
</script>

{#if visible}
  <dialog
    class="modal-container"
    aria-label={label}
    bind:this={container}
    on:cancel|self|preventDefault={close}
  >
    <slot />
  </dialog>
{/if}

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .modal-container {
    @apply fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 text-base-color;
  }

  .modal-container::backdrop {
    background: transparent;
  }
</style>
