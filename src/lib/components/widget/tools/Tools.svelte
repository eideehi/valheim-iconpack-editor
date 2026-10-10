<script lang="ts">
  import FullScreen from "./FullScreen.svelte";
  import ThemeSwitcher from "./ThemeSwitcher.svelte";
  import LanguageSelect from "./LanguageSelect.svelte";
  import GitHub from "./GitHub.svelte";
  import Licenses from "./Licenses.svelte";
</script>

<div class="tools">
  <FullScreen />
  <LanguageSelect />
  <ThemeSwitcher />
  <GitHub />
  <Licenses />
</div>

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .tools {
    @apply flex items-center justify-center gap-4 text-xl;
  }
</style>
