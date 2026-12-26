<script lang="ts">
  import { nanoid } from "nanoid";
  import _ from "~lodash";
  import { t } from "@/lib/i18n";
  import { clickOutside } from "@/lib/directive";
  import Modal, { getModal } from "#/modal/Modal.svelte";
  import CopyrightIcon from "~icons/mdi/copyright";
  import CloseIcon from "~icons/mingcute/close-circle-line";
  import licenses from "@/assets/data/licenses.json";

  let id = nanoid();
  let container: HTMLElement;

  function onClickOutside(target: Node): void {
    if (container == null) return;
    if (!container.contains(target)) {
      getModal(id)?.close();
    }
  }
</script>

<Modal {id} label={$t("licenses.caption")}>
  <div class="modal" use:clickOutside={onClickOutside}>
    <button
      class="close-button"
      aria-label={$t("dialog.close")}
      title={$t("dialog.close")}
      on:click={() => getModal(id)?.close()}
    >
      <CloseIcon />
    </button>
    <ul class="license-list">
      <li class="caption">
        <span>{$t("licenses.caption")}</span>
      </li>
      {#each _.keys(licenses) as key (key)}
        <li class="license-item">
          <table class="license">
            <tbody>
              <tr>
                <th>{$t("licenses.library.name")}</th>
                <td>{_.get(licenses[key], ["name"], "")}</td>
              </tr>
              <tr>
                <th>{$t("licenses.library.version")}</th>
                <td>{_.get(licenses[key], ["version"], "")}</td>
              </tr>
              <tr>
                <th>{$t("licenses.library.publisher")}</th>
                <td>{_.get(licenses[key], ["publisher"], "")}</td>
              </tr>
              <tr>
                <th>{$t("licenses.library.license")}</th>
                <td>{_.get(licenses[key], ["licenseText"], "")}</td>
              </tr>
            </tbody>
          </table>
        </li>
      {/each}
    </ul>
  </div>
</Modal>

<div bind:this={container} class="licenses">
  <button
    on:click={() => getModal(id)?.open()}
    aria-label={$t("tools.licenses")}
    title={$t("tools.licenses")}
  >
    <CopyrightIcon />
  </button>
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .licenses {
    @apply flex items-center justify-center;
  }

  .modal {
    @apply relative h-full w-1/2 translate-x-1/2 bg-base-color;
  }

  .close-button {
    @apply fixed top-2.5 right-10 rounded-full bg-base-color text-3xl;
  }

  .license-list {
    @apply h-full overflow-auto;
  }

  .caption {
    @apply my-8 flex justify-center text-xl;
  }

  .license-item {
    @apply p-4;
  }

  .license {
    @apply border-separate border-spacing-x-4 border-spacing-y-0.5;
  }

  th {
    @apply whitespace-nowrap;
  }
</style>
