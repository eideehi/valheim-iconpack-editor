<script lang="ts">
  import Markdown from "markdown-it";
  import DialogModal from "#/modal/DialogModal.svelte";

  export let id: string;
  export let markdown: Nullable<string>;
</script>

{#if markdown}
  <DialogModal {id} label={markdown.split("\n")[0].replace(/^#+\s*/, "")}>
    <div class="markdown">
      {@html new Markdown().render(markdown)}
    </div>
  </DialogModal>
{/if}
