<script lang="ts">
  export let ref: Nullable<HTMLElement>;
  export let positiveDirection: "left" | "right";

  import { t } from "@/lib/i18n";
  const right = positiveDirection === "right";
  let percent = 0;
  let baseX = 0;
  let baseW = 0;

  function observeWidth(node: HTMLElement) {
    const panel = ref;
    const parent = node.parentElement;
    if (!panel || !parent) return;
    const observer = new ResizeObserver(() => {
      percent = Math.round((100 * panel.offsetWidth) / parent.clientWidth);
    });
    observer.observe(panel);
    observer.observe(parent);
    return { destroy: () => observer.disconnect() };
  }

  function resize(width: number): void {
    if (ref) ref.style.width = Math.max(0, width) + "px";
  }

  function dragStart(event: PointerEvent & { currentTarget: HTMLElement }): void {
    if (!ref || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    baseX = event.clientX;
    baseW = ref.offsetWidth;
  }

  function dragging(event: PointerEvent & { currentTarget: HTMLElement }): void {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      resize(baseW + (event.clientX - baseX) * (right ? 1 : -1));
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (!ref || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    resize(ref.offsetWidth + ((event.key === "ArrowRight") === right ? 16 : -16));
  }
</script>

{#if ref}
  <!-- A focusable separator is an adjustable window splitter. -->
  <!-- svelte-ignore a11y-no-noninteractive-tabindex a11y-no-noninteractive-element-interactions -->
  <div
    class="resize-bar"
    role="separator"
    aria-orientation="vertical"
    aria-valuenow={percent}
    aria-label={$t(right ? "iconpack-editor.resize-files" : "iconpack-editor.resize-entries")}
    use:observeWidth
    tabindex="0"
    on:pointerdown={dragStart}
    on:pointermove={dragging}
    on:keydown={onKeyDown}
  >
    <div class="vertical-border"></div>
  </div>
{/if}

<style lang="postcss">
  @reference "@/assets/styles/app.css";

  .resize-bar {
    @apply flex h-full w-1.5 shrink-0 cursor-ew-resize touch-none justify-center;
  }

  .resize-bar > .vertical-border {
    @apply h-full w-[1px] border-l border-base-color;
  }
</style>
