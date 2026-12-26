<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import pick from "lodash-es/pick";
  import get from "lodash-es/get";
  import { nanoid } from "nanoid";
  import { t } from "@/lib/i18n";
  import { getModal } from "#/modal/Modal.svelte";
  import MarkdownDialogModal from "#/modal/MarkdownDialogModal.svelte";
  import CloseIcon from "~icons/mingcute/close-fill";
  import HelpIcon from "~icons/mingcute/question-line";

  export let label: Nullable<string> = "";
  export let value: Nullable<string> = null;
  export let options: {
    disabled?: boolean;
    required?: boolean;
    placeholder?: Nullable<string>;
    validation?: Predicate1<Nullable<string>>;
    help?: Nullable<string>;
  } = {};

  const inputOptions = pick(options, ["disabled", "required"]);
  const validation = get(options, "validation", () => true);

  const id = nanoid();
  const dispatcher = createEventDispatcher();

  let invalid = false;
  let error = "";

  const setError = (msg: string) => {
    error = msg;
    invalid = msg.length > 0;
  };

  function update({ target }: Event): void {
    if (target instanceof HTMLInputElement) {
      ({ value } = target);
      dispatcher("change", { value });
      validate();
    }
  }

  function validate(): void {
    const isEmpty = !value?.trim();
    if (isEmpty && options.required) {
      setError("forms.common.error.required");
      return;
    }
    if (!isEmpty && !validation(value)) {
      setError("forms.common.error.invalid-text-format");
      return;
    }
    setError("");
  }

  function clear(): void {
    value = undefined;
    dispatcher("change", { value });
    validate();
  }
</script>

<MarkdownDialogModal {id} markdown={options.help} />

<div class="input-container" class:disabled={options.disabled}>
  {#if label}
    <div class="label-row">
      <label class="label" for={id}>{label}</label>
      {#if options.required}
        <span class="required"> {$t("forms.common.required-mark")} </span>
      {/if}
    </div>
  {/if}
  <div class="input-row" class:invalid>
    <input
      {...inputOptions}
      aria-invalid={invalid}
      aria-describedby={invalid ? id + "-error" : undefined}
      {id}
      bind:value
      class="input"
      on:focusout={validate}
      on:input={update}
      on:keydown
      on:keyup
      type="text"
    />
    {#if options.placeholder && !value}
      <span class="placeholder">{options.placeholder}</span>
    {/if}
    {#if !options.required}
      <button
        type="button"
        class="clear-button"
        aria-label={$t("forms.common.clear-value")}
        title={$t("forms.common.clear-value")}
        on:click={clear}
      >
        <CloseIcon />
      </button>
    {/if}
  </div>
  {#if invalid && error}
    <span class="error" id="{id}-error" role="alert">{$t(error)}</span>
  {/if}
  {#if !options.disabled && options.help}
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

  .input-container {
    @apply relative flex flex-col gap-y-0.5;
  }

  .input-container.disabled {
    @apply opacity-50;
  }

  .required {
    @apply text-lg font-bold text-ui-red;
  }

  .input-row {
    @apply relative flex rounded-sm border-2 border-base-color;
  }

  .input-row:hover {
    @apply border-hover;
  }

  .input-row:focus-within {
    @apply border-ui-blue;
  }

  .input-row.invalid {
    @apply border-ui-red;
  }

  .input {
    @apply grow p-2;
  }

  .input-container.disabled .input {
    @apply cursor-not-allowed;
  }

  .placeholder {
    @apply pointer-events-none absolute p-2;
  }

  .clear-button {
    @apply mr-2;
  }

  .input-container:hover > .help-button,
  .help-button:hover,
  .help-button:focus-visible {
    @apply opacity-100;
  }

  .error {
    @apply font-bold text-ui-red;
  }

  .help-button {
    @apply absolute top-0 right-0 text-xl opacity-50;
  }
</style>
