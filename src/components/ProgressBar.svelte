<script lang="ts">
  interface Props {
    color: "fuchsia" | "cyan" | "gray";
    average?: number;
    goalAverage?: number;
    showGoal?: boolean;
    width?: string;
    description?: string;
  }

  const {
    color,
    average,
    goalAverage,
    showGoal = false,
    width = "100%",
    description,
  }: Props = $props();
</script>

<div class="flex justify-start items-baseline gap-4 mb-2">
  <div
    class={[
      "relative h-8 flex items-stretch justify-start",
      {
        "bg-fuchsia-200": color === "fuchsia",
        "bg-cyan-200": color === "cyan",
        "bg-gray-400": color === "gray",
      },
    ]}
    style={{ width }}
  >
    <div
      class={[
        "flex items-center text-white text-nowrap text-shadow-md",
        {
          "bg-fuchsia-700": color === "fuchsia",
          "bg-cyan-700": color === "cyan",
          "bg-gray-700": color === "gray",
        },
      ]}
      style={{ width: `${(average ?? 0) * 100}%` }}
    >
      <span class="px-4">
        {average ? `Average ${Math.round(average * 1000) / 10}%` : "???"}
      </span>
    </div>

    {#if showGoal && goalAverage !== undefined}
      <div
        class="h-full border-r-2 border-black absolute"
        style={{
          left: `${goalAverage * 100}%`,
        }}
      >
        <span
          class="border-8 border-transparent border-t-black absolute top-0 left-px -translate-x-1/2"
        ></span>
        <span
          class="absolute -top-1 -translate-y-full -translate-x-1/2 text-xs text-center text-nowrap"
        >
          🎯 Goal: {`${Math.floor(goalAverage * 100)}%`}
        </span>
      </div>
    {/if}
  </div>

  {#if description}
    <span>{description}</span>
  {/if}
</div>
