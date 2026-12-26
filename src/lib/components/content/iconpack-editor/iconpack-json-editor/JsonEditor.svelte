<script lang="ts">
  import type { VirtualFile } from "@/lib/utils/virtual-file-system";
  import type { AutomaticsJsonEntry } from "@/lib/utils/automatics-iconpack";
  import type { JsonEditorContext } from "./context";
  import TargetEditor from "./TargetEditor.svelte";
  import SpriteEditor from "./SpriteEditor.svelte";
  import OptionsEditor from "./OptionsEditor.svelte";
  import Buttons from "./Buttons.svelte";
  import { iconpack } from "@/lib/utils/automatics-iconpack";
  import { writable } from "svelte/store";
  import { setContext } from "svelte";
  import { jsonEditorContextKey } from "./context";

  export let overwrite: boolean;
  export let entry: AutomaticsJsonEntry;
  export let spriteFile: Nullable<VirtualFile>;

  export let pending = false;
  let ready = false;
  const isOverwrite = writable(false);
  const isValid = writable(false);

  setContext<JsonEditorContext>(jsonEditorContextKey, {
    isOverwrite,
    isValid,
  });

  $: {
    isOverwrite.set(overwrite);
    isValid.set(iconpack.isValidJsonEntry(entry) && spriteFile != null && ready);
  }
</script>

<div class="editor-wrapper">
  <div class="editor">
    <TargetEditor bind:entry />
    <SpriteEditor bind:pending bind:ready bind:entry bind:spriteFile />
    <OptionsEditor bind:entry {spriteFile} />
    <Buttons />
  </div>
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .editor-wrapper {
    @apply flex h-full min-w-0 grow flex-col items-center overflow-y-auto;
  }

  .editor {
    @apply flex h-full w-full max-w-[clamp(30rem,60vw,54rem)] flex-col gap-8 p-8;
  }
</style>
