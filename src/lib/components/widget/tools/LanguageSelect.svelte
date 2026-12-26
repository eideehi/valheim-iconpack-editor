<script lang="ts">
  import i18next from "i18next";
  import { language, t } from "@/lib/i18n";
  import { clickOutside } from "@/lib/directive";
  import LanguageIcon from "~icons/mdi/translate";

  const languages = ["en", "ja"] as const;
  type Language = (typeof languages)[number];

  let active = false;
  let trigger: HTMLButtonElement;

  function setActive(newValue: boolean): void {
    active = newValue;
  }

  function changeLanguage(newLanguage: Language): void {
    void i18next.changeLanguage(newLanguage);
    setActive(false);
    trigger.focus();
  }
</script>

<svelte:window
  on:keydown={(event) => {
    if (active && event.key === "Escape") {
      setActive(false);
      trigger.focus();
    }
  }}
/>

<div
  class="language-select"
  on:focusout={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(false);
  }}
  use:clickOutside={() => setActive(false)}
>
  <button
    bind:this={trigger}
    aria-expanded={active}
    on:click={() => setActive(!active)}
    aria-label={$t("tools.language")}
    title={$t("tools.language")}
  >
    <LanguageIcon />
  </button>
  <div class="languages" class:active>
    {#each languages as lang (lang)}
      {@const current = $language === lang}
      <button
        class="language"
        class:current
        aria-current={current ? "true" : undefined}
        on:click={() => changeLanguage(lang)}
      >
        {$t(`languages.${lang}`)}
      </button>
    {/each}
  </div>
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .language-select {
    @apply relative flex items-center justify-center;
  }

  .languages {
    @apply absolute top-full left-1/2 mt-3 flex w-max -translate-x-1/2 flex-col gap-0.5 rounded-sm border-2 border-base-color bg-base-color p-2 text-lg shadow-sm;
  }

  .languages:not(.active) {
    @apply hidden;
  }

  .language {
    @apply rounded-sm p-1.5;
  }

  .language:hover {
    @apply bg-dark/50;
  }

  .language.current {
    @apply font-bold;
  }
</style>
