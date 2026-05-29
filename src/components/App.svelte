<script lang="ts">
  import { defaultScore, type Gradebook } from "../gradebook";
  import Report from "./Report.svelte";
  const gradebook = $state<Gradebook>({
    students: [
      {
        id: "1",
        name: "John Doe",
        scores: {},
      },
      {
        id: "2",
        name: "Jane Smith",
        scores: {},
      },
    ],
    assignments: [
      {
        id: "1",
        name: "Assignment 1",
        category: "1",
        dueDate: new Date(),
        points: 10,
      },
      {
        id: "2",
        name: "Test 1",
        category: "2",
        dueDate: new Date(),
        points: 50,
      },
    ],
    categories: [
      {
        id: "1",
        name: "Formative",
        skyward: { key: "FORM" },
        weight: 0.3,
      },
      {
        id: "2",
        name: "Summative",
        skyward: { key: "SUM" },
        weight: 0.7,
      },
    ],
  });
</script>

<div
  class="w-screen h-screen divide-x divide-mist-400 grid grid-cols-2 overflow-hidden print:contents"
>
  <div class="overflow-y-auto print:hidden">
    <div
      class="grid"
      style={`grid-template-columns: 200px repeat(${gradebook.assignments.length}, 100px)`}
    >
      <div class="border-r border-b border-mist-400 sticky left-0">
        <div class="px-2 py-1 font-medium text-center">Student</div>
      </div>

      {#each gradebook.assignments as assignment (assignment.id)}
        <div
          class="border-r border-b border-mist-400 text-center px-2 py-1"
          title={assignment.name}
        >
          <div class="font-medium truncate">{assignment.name}</div>
          <div class="text-xs text-gray-500">
            /{assignment.points} pts
          </div>
        </div>
      {/each}

      {#each gradebook.students as student (student.id)}
        <div class="border-r border-b border-mist-400 left-0 sticky">
          <input
            type="text"
            class="w-full px-2 py-1 text-center bg-transparent focus:outline-none focus:bg-mist-200 focus:ring-2 focus:ring-blue-500/50"
            bind:value={student.name}
          />
        </div>
        {#each gradebook.assignments as assignment (assignment.id)}
          {@const score = student.scores[assignment.id] ?? { ...defaultScore }}
          <div class="border-r border-b border-mist-400">
            <input
              type="number"
              class="w-full px-2 py-1 text-center bg-transparent focus:outline-none focus:bg-mist-200 focus:ring-2 focus:ring-blue-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="*"
              bind:value={score.points}
              min="0"
              max={assignment.points}
            />
          </div>
        {/each}
      {/each}

      <div class="border-r border-b border-mist-400 sticky left-0">
        <button
          class="size-full px-2 py-1 cursor-pointer hover:bg-mist-200 active:bg-mist-300"
          onclick={() => {
            const newStudent = {
              id: crypto.randomUUID(),
              name: "",
              scores: {},
            };
            gradebook.students.push(newStudent);
          }}>+ Add student</button
        >
      </div>
    </div>
  </div>

  <div class="overflow-y-auto relative not-print:p-12">
    <button
      class="absolute flex gap-2 top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 active:bg-blue-700 cursor-pointer print:hidden"
      onclick={() => window.print()}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="1.5"
        stroke="currentColor"
        class="size-6"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z"
        />
      </svg>
      <span>Print</span>
    </button>
    <Report {gradebook} />
  </div>
</div>
