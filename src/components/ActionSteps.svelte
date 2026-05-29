<script lang="ts">
  interface Props {
    problemText: string;
    problemBullets: string[];
    actionResult: string;
  }

  const { problemText, problemBullets, actionResult }: Props = $props();
</script>

<div class="border-2 border-gray-400 bg-gray-200 p-4">
  <h2 class="text-lg font-semibold">⚠️ Action Steps</h2>
  <p class="font-semibold">{problemText}</p>
  <ul class="list-disc list-inside pl-6">
    {#each problemBullets as bullet}
      <li>{bullet}</li>
    {/each}
  </ul>
  <p class="mt-2">
    🎯 {actionResult}
  </p>
</div>
