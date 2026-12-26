<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import _ from "~lodash";
  import { nanoid } from "nanoid";
  import Decimal from "decimal.js-light";
  import { t } from "@/lib/i18n";
  import { getModal } from "#/modal/Modal.svelte";
  import MarkdownDialogModal from "#/modal/MarkdownDialogModal.svelte";
  import DownIcon from "~icons/bxs/chevron-down";
  import UpIcon from "~icons/bxs/chevron-up";
  import CrossIcon from "~icons/mingcute/close-fill";
  import HelpIcon from "~icons/mingcute/question-line";

  export let label: Nullable<string> = null;
  export let value: Nullable<number> = null;
  export let options: {
    disabled?: boolean;
    required?: boolean;
    placeholder?: Nullable<string>;
    max?: Nullable<number>;
    min?: Nullable<number>;
    integer?: boolean;
    step?: Nullable<number>;
    help?: Nullable<string>;
  } = {};

  const id = nanoid();
  const dispatch = createEventDispatcher();

  let textValue: string;
  let editing = false;
  let changed = false;
  $: if (!editing) textValue = value == null ? "" : value.toString();

  let min: number;
  $: min = options.min != null ? options.min : 0;

  let max: number;
  $: max = options.max != null ? options.max : Number.MAX_SAFE_INTEGER;

  let step = 1;
  $: step = options.step != null ? options.step : 1;

  const clamp = (decimal: Decimal): Decimal => {
    if (decimal.gt(max)) return new Decimal(max);
    if (decimal.lt(min)) return new Decimal(min);
    return decimal;
  };

  function update(next: Nullable<number>): void {
    value = next;
    dispatch("change", { value });
  }

  function validate(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const next = input.value;
    const pattern = options.integer ? /^\d*$/ : /^\d*\.?\d*$/;
    if (!pattern.test(next)) {
      input.value = textValue;
      return;
    }
    changed = true;
    textValue = next;
    if (!next) update(null);
    else if (next !== ".") {
      const number = Number(next);
      if (number >= min && number <= max) update(number);
    }
  }

  function commit(): void {
    if (!changed) return;
    changed = false;
    if (textValue && textValue !== ".") {
      update(clamp(new Decimal(textValue)).toNumber());
    }
    textValue = value == null ? "" : value.toString();
  }

  function clear(): void {
    textValue = "";
    update(null);
  }

  function stepValue(increment: boolean): void {
    if (value == null) {
      value = increment ? Math.max(min, step) : min;
    } else if (increment) {
      value = clamp(new Decimal(value).plus(step)).toNumber();
    } else {
      value = clamp(new Decimal(value).minus(step)).toNumber();
    }
    dispatch("change", { value });
  }
</script>

<MarkdownDialogModal {id} markdown={options.help} />

<div class="number-input">
  {#if label}
    <div class="label-row">
      <label class="label" for={id}>{label}</label>
      {#if options.required}
        <span class="required"> {$t("forms.common.required-mark")} </span>
      {/if}
    </div>
  {/if}
  <div class="input-row">
    <div class="input-container">
      <input
        {id}
        value={textValue}
        class="input"
        inputmode={options.integer ? "numeric" : "decimal"}
        on:input={validate}
        on:focus={() => (editing = true)}
        on:blur={() => {
          editing = false;
          commit();
        }}
        on:keydown={(event) => {
          if (event.key === "Enter") commit();
        }}
        type="text"
      />
      {#if options.placeholder && !textValue}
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
          <CrossIcon />
        </button>
      {/if}
    </div>
    <div class="spinner-container">
      <button
        type="button"
        on:click={() => stepValue(true)}
        aria-label={$t("forms.number-input.increase")}
        title={$t("forms.number-input.increase")}
      >
        <UpIcon />
      </button>
      <button
        type="button"
        on:click={() => stepValue(false)}
        aria-label={$t("forms.number-input.decrease")}
        title={$t("forms.number-input.decrease")}
      >
        <DownIcon />
      </button>
    </div>
  </div>
  {#if !options.disabled && !_.isEmpty(options.help)}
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

  .number-input {
    @apply relative flex flex-col gap-y-0.5;
  }

  .label-row {
    @apply pt-1;
  }

  .required {
    @apply text-lg font-bold text-ui-red;
  }

  .input-row {
    @apply flex rounded-sm border-2 border-base-color;
  }

  .input-row:hover {
    @apply border-hover;
  }

  .input-row:focus-within {
    @apply border-ui-blue;
  }

  .input-container {
    @apply relative flex grow border-r-2 border-base-color;
  }

  .input-row:hover > .input-container {
    @apply border-hover;
  }

  .input-row:focus-within > .input-container {
    @apply border-ui-blue;
  }

  .input {
    @apply grow py-2 pr-8 pl-2;
  }

  .placeholder {
    @apply pointer-events-none absolute inset-x-0 truncate p-2 pr-8 text-sm;
  }

  .clear-button {
    @apply absolute inset-y-0 right-2;
  }

  .spinner-container {
    @apply flex flex-col;
  }

  .spinner-container > button {
    @apply text-base;
  }

  .spinner-container > button:last-child {
    @apply border-t-2 border-base-color;
  }

  .input-row:hover .spinner-container > button:last-child {
    @apply border-hover;
  }

  .input-row:focus-within > .spinner-container > button:last-child {
    @apply border-ui-blue;
  }

  .number-input:hover > .help-button,
  .help-button:hover,
  .help-button:focus-visible {
    @apply opacity-100;
  }

  .help-button {
    @apply absolute top-0 right-0 text-xl opacity-50;
  }
</style>
