<script lang="ts">
  import { language, t } from "@/lib/i18n";
  import { clickOutside } from "@/lib/directive";
  import LanguageIcon from "~icons/mdi/translate";

  const languages = ["en", "ja"] as const;
  type Language = (typeof languages)[number];

  let active = false;

  function setActive(newValue: boolean): void {
    active = newValue;
  }

  function changeLanguage(newLanguage: Language): void {
    language.set(newLanguage);
    setActive(false);
  }
</script>

<div class="language-select" use:clickOutside={() => setActive(false)}>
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
  <button
    on:click={() => setActive(!active)}
    aria-label={$t("tools.language")}
    title={$t("tools.language")}
  >
    <LanguageIcon />
  </button>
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
