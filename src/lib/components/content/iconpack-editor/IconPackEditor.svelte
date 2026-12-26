<script lang="ts">
  import type { VirtualDirectory, VirtualFile } from "@/lib/utils/virtual-file-system";
  import type {
    AutomaticsIconPackJson,
    AutomaticsJsonEntry,
  } from "@/lib/utils/automatics-iconpack";
  import type { IconPackEditorContext } from "./context";
  import { setContext, tick } from "svelte";
  import _ from "~lodash";
  import { t } from "@/lib/i18n";
  import { iconpack } from "@/lib/utils/automatics-iconpack";
  import { iconPackEditorContextKey } from "./context";
  import type { ConfirmDialogApi } from "@/lib/store/modal";
  import ConfirmDialog from "#/modal/ConfirmDialog.svelte";
  import FilesView from "./files-view/FilesView.svelte";
  import JsonEditor from "./iconpack-json-editor/JsonEditor.svelte";
  import JsonView from "#/content/iconpack-editor/iconpack-json-view/JsonView.svelte";
  import ResizeBar from "./resize-bar/ResizeBar.svelte";

  export let files: VirtualDirectory;
  export let dirty = false;

  let filesView: Nullable<HTMLElement> = null;
  let jsonView: Nullable<HTMLElement> = null;
  let confirmDialog: ConfirmDialogApi;

  let json: AutomaticsIconPackJson = iconpack.readIconPackJson(files);

  let entry: AutomaticsJsonEntry = iconpack.defaultJsonEntry();
  let spriteFile: Nullable<VirtualFile> = null;
  let lastSavedEntry: Nullable<AutomaticsJsonEntry> = null;

  // Bumped whenever a new edit session starts so the form is remounted without stale validation
  // errors left over from the previous entry.
  let editSession = 0;

  let baseline: { entry: AutomaticsJsonEntry; spriteFile: Nullable<VirtualFile> } = {
    entry: _.cloneDeep(entry),
    spriteFile,
  };

  // Child editors may normalize the entry after it is replaced, so the baseline is taken again once
  // they have settled.
  function resetBaseline(): void {
    baseline = { entry: _.cloneDeep(entry), spriteFile };
    void tick().then(() => {
      baseline = { entry: _.cloneDeep(entry), spriteFile };
    });
  }

  let selected: Nullable<AutomaticsJsonEntry> = null;
  let pending = false;
  $: dirty = pending || !_.isEqual(entry, baseline.entry) || spriteFile !== baseline.spriteFile;

  $: activeEntry = selected ?? (dirty ? null : lastSavedEntry);
  $: editing = selected && iconpack.isTargetEqual(selected, entry) ? selected : null;

  function confirmDiscard(): Promise<boolean> {
    if (!dirty) return Promise.resolve(true);
    return confirmDialog.ask($t("iconpack-editor.confirm.discard.message"), {
      confirmLabel: $t("iconpack-editor.confirm.discard.confirm"),
      danger: true,
    });
  }

  function targetLabel(target: AutomaticsJsonEntry): string {
    const level = _.get(target.target, ["metadata", "level"], null);
    const name = target.target.name;
    return level != null ? `${name} (${$t("json-view.entry.level", { level })})` : name;
  }

  function resetForm(): void {
    selected = null;
    entry = iconpack.defaultJsonEntry();
    spriteFile = null;
    pending = false;
    editSession += 1;
    resetBaseline();
  }

  async function openEntry(target: AutomaticsJsonEntry): Promise<void> {
    if (!(await confirmDiscard())) return;
    selected = target;
    entry = _.cloneDeep(target);
    spriteFile = iconpack.getSpriteFile(files, entry);
    lastSavedEntry = null;
    pending = false;
    editSession += 1;
    resetBaseline();
  }

  async function newEntry(): Promise<void> {
    if (!(await confirmDiscard())) return;
    lastSavedEntry = null;
    resetForm();
  }

  async function deleteEntry(): Promise<void> {
    if (!editing) return;
    const target = editing;
    const confirmed = await confirmDialog.ask(
      $t("iconpack-editor.confirm.delete.message", {
        target: targetLabel(target),
        interpolation: { escapeValue: false },
      }),
      { confirmLabel: $t("iconpack-editor.confirm.delete.confirm"), danger: true }
    );
    if (!confirmed) return;
    json = iconpack.removeJsonEntry(files, json, target);
    files = files;
    lastSavedEntry = null;
    resetForm();
  }

  async function saveEntry(): Promise<void> {
    if (!spriteFile) return;
    const result = iconpack.saveJsonEntry(files, json, entry, spriteFile, editing);
    if ("error" in result) {
      await confirmDialog.ask(
        $t("iconpack-editor.error." + result.error, {
          file: entry.sprite.file,
          target: result.conflict ? targetLabel(result.conflict) : "",
        }),
        { cancelable: false }
      );
      return;
    }
    json = result.json;
    files = files;
    lastSavedEntry = result.saved;
    resetForm();
  }

  setContext<IconPackEditorContext>(iconPackEditorContextKey, {
    saveEntry: () => void saveEntry(),
    openEntry: (target) => void openEntry(target),
    newEntry: () => void newEntry(),
    deleteEntry: () => void deleteEntry(),
  });

  function onBeforeUnload(event: BeforeUnloadEvent): Nullable<string> {
    if (!__DEV_MODE__) {
      event.preventDefault();
      return (event.returnValue = "");
    }
    return null;
  }
</script>

<svelte:window on:beforeunload={onBeforeUnload} />

<div class="iconpack-editor">
  <FilesView bind:ref={filesView} {files} />
  <ResizeBar positiveDirection="right" ref={filesView} />
  {#key editSession}
    <JsonEditor bind:pending bind:entry bind:spriteFile overwrite={editing != null} />
  {/key}
  <ResizeBar positiveDirection="left" ref={jsonView} />
  <JsonView bind:ref={jsonView} {activeEntry} {files} {json} {lastSavedEntry} />
</div>

<ConfirmDialog bind:this={confirmDialog} />

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .iconpack-editor {
    @apply flex h-full w-full overflow-hidden select-none;
  }
</style>
