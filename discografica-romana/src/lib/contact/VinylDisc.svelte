<script lang="ts">
  let { size, finish, color }: { size: number; finish?: string; color?: string } = $props();
</script>

<span class="vinyl-disc" class:black={finish === 'black'} class:colored={finish === 'colored'}
  class:clear={finish === 'clear'} class:special={finish === 'special'}
  style:--disc-size={size + 'rem'} style:--disc-color={color} aria-hidden="true"></span>

<style>
  .vinyl-disc {
    display: block;
    position: relative;
    width: var(--disc-size);
    aspect-ratio: 1;
    border: 1px solid #939398;
    border-radius: 50%;
    background: repeating-radial-gradient(circle, #535359 0 2px, #44444a 2px 3px);
  }
  .black { background: repeating-radial-gradient(circle, #232327 0 2px, #141416 2px 3px); }
  .colored { background: repeating-radial-gradient(circle, transparent 0 2px, #0003 2px 3px), var(--disc-color, #535359); }
  .clear { background: repeating-radial-gradient(circle, #dde2ec45 0 2px, #dde2ec20 2px 3px); }
  .special { background: repeating-conic-gradient(#4e5368 0deg 24deg, #865d83 24deg 68deg, #b697aa 68deg 86deg); }
  .vinyl-disc::after {
    content: '';
    position: absolute;
    inset: 36%;
    border-radius: 50%;
    background: radial-gradient(circle, var(--bg) 0 13%, #dedde3 15% 100%);
  }
</style>
