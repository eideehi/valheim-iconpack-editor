<script lang="ts">
  import type { VirtualDirectory } from "@/lib/utils/virtual-file-system";
  import Directory from "./Directory.svelte";

  export let ref: Nullable<HTMLElement>;
  export let files: VirtualDirectory;
</script>

<div bind:this={ref} class="file-tree">
  <div class="files">
    <Directory directory={files} />
  </div>
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .file-tree {
    @apply flex w-[clamp(17rem,20vw,20rem)] max-w-[max(25%,calc(50%_-_13rem))] min-w-[min(12rem,22%)] shrink-0 flex-col overflow-auto;
  }

  .files {
    @apply h-full px-6 pb-4 whitespace-nowrap select-none;
  }
</style>
