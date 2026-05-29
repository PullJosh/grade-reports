<script lang="ts">
  import type { Assignment, Gradebook } from "../gradebook";
  import ActionSteps from "./ActionSteps.svelte";
  import ProgressBar from "./ProgressBar.svelte";

  const { gradebook }: { gradebook: Gradebook } = $props();

  function passRequirementMessage(targetToPass: number, confident = false) {
    if (targetToPass <= 0) {
      return `you ${confident ? "will" : "would"} pass the class no matter what you ${confident ? "get" : "got"} on the exam`;
    }
    return `you ${confident ? "will" : "would"} need a ${Math.ceil(targetToPass * 100)}% on the midterm exam to pass the class`;
  }

  function weighting(assignment: Assignment) {
    // if (assignment.category === "SUM") {
    //   if (assignment.name.startsWith("Unit 5")) {
    //     return 0.5;
    //   }
    //   if (assignment.name === "Radicals Quiz") {
    //     return 0.5;
    //   }
    //   if (assignment.name === "Unit 8 Test") {
    //     return 1.25;
    //   }
    // }
    // return 1;

    const weightingOverrides: Record<string, number> = {
      "Unit 6 Project": 0.5,
      "#084": 0.75,
      "#092A": 0.75,
      "#092B": 0.75,
      "#092C": 0.75,
      "#096": 0.5,
      "#101A": 0.5,
      "#101B": 0.5,
      "#110": 2.0,
    };

    for (const [assignmentName, weight] of Object.entries(weightingOverrides)) {
      if (assignment.name.startsWith(assignmentName)) {
        return weight;
      }
    }
    return 1;
  }
</script>

<div>
  {#each gradebook.students as student, index (student.id)}
    {@const scores = Object.entries(student.scores)
      .map(([assignmentId, score]) => {
        const assignment = gradebook.assignments.find(
          (a) => a.id === assignmentId,
        );
        if (!assignment) return null;
        return { ...score, assignment };
      })
      .filter((s) => !!s)
      .sort((a, b) => {
        const dateA = a.assignment.dueDate;
        const dateB = b.assignment.dueDate;
        return dateA.getTime() - dateB.getTime();
      })}
    {@const summativeScores = scores.filter(
      (score) => score.assignment.category === "SUM",
    )}
    {@const summativeUnder50 = summativeScores.filter(
      (score) =>
        score.points === null || // Users should be able to choose how asterisks (null) are treated
        score.points / score.assignment.points < 0.5,
    )}
    {@const summativePointsEarned = summativeScores.reduce(
      (acc, score) => acc + (score.points ?? 0) * weighting(score.assignment),
      0,
    )}
    {@const summativeMaxPoints = summativeScores.reduce(
      (acc, score) =>
        acc +
        // Users should be able to choose how asterisks (null) are treated
        (score.points !== null ? score.assignment.points : 0) *
          weighting(score.assignment),
      0,
    )}
    {@const summativeAverage =
      summativeMaxPoints === 0 ? 0 : summativePointsEarned / summativeMaxPoints}

    <!-- The proposed action step is to replace all summative 0s with summative 80% scores. -->
    {@const summativePointsEarnedAfterActionSteps =
      summativePointsEarned +
      summativeScores
        .filter((score) => score.points === 0)
        .map((score) => 0.8 * score.assignment.points)
        .reduce((a, b) => a + b, 0)}
    {@const summativeAverageAfterActionSteps =
      summativeMaxPoints === 0
        ? 0
        : summativePointsEarnedAfterActionSteps / summativeMaxPoints}
    {@const formativeScores = scores.filter(
      (score) => score.assignment.category === "FORM",
    )}
    {@const missingFormatives = formativeScores.filter(
      (score) => score.missing,
    )}
    {@const formativePointsEarned = formativeScores.reduce(
      (acc, score) => acc + (score.points ?? 0) * weighting(score.assignment),
      0,
    )}
    {@const formativeMaxPoints = formativeScores.reduce(
      (acc, score) =>
        acc +
        // Users should be able to choose how asterisks (null) are treated
        (score.points !== null ? score.assignment.points : 0) *
          weighting(score.assignment),
      0,
    )}
    {@const formativeAverage =
      formativeMaxPoints === 0 ? 0 : formativePointsEarned / formativeMaxPoints}

    <!-- The proposed action step is to replace all missing formatives with formative 80% scores. -->
    {@const formativePointsEarnedAfterActionSteps =
      formativePointsEarned +
      formativeScores
        .filter((score) => score.missing)
        .map((score) => 0.8 * score.assignment.points)
        .reduce((a, b) => a + b, 0)}
    {@const formativeAverageAfterActionSteps =
      formativeMaxPoints === 0
        ? 0
        : formativePointsEarnedAfterActionSteps / formativeMaxPoints}
    {@const currentTermAverage =
      0.7 * summativeAverage + 0.3 * formativeAverage}

    <!-- 
            Overall 0.6 = currentTermAverage * 0.8 + examTargetToPass * 0.2
            0.6 - currentTermAverage * 0.8 = examTargetToPass * 0.2
            (0.6 - currentTermAverage * 0.8) / 0.2 = examTargetToPass
          -->
    {@const examTargetToPass = (0.6 - currentTermAverage * 0.8) / 0.2}
    {@const termAverageAfterActionSteps =
      0.7 * summativeAverageAfterActionSteps +
      0.3 * formativeAverageAfterActionSteps}
    {@const examTargetToPassAfterActionSteps =
      (0.6 - termAverageAfterActionSteps * 0.8) / 0.2}

    <div
      class={[
        "break-inside-avoid",
        {
          "print:break-after-page not-print:mb-20":
            index < gradebook.students.length - 1,
        },
      ]}
    >
      <h1 class="text-2xl font-bold">{student.name}</h1>
      <div class="text-sm text-gray-700">
        Report generated {new Date().toLocaleString()}
      </div>

      <h2 class="mt-4 text-lg font-semibold text-fuchsia-700">Summative</h2>
      <ProgressBar
        color="fuchsia"
        width={`${0.7 * 0.8 * 100}%`}
        average={summativeAverage}
        goalAverage={summativeAverageAfterActionSteps}
        showGoal={summativePointsEarnedAfterActionSteps > summativePointsEarned}
        description="Weighted 70% of term grade"
      />
      {#if summativePointsEarnedAfterActionSteps > summativePointsEarned}
        <ActionSteps
          problemText="You can take/retake/improve these <50% summative grades:"
          problemBullets={summativeUnder50.map(
            (score) =>
              // Users should be able to choose how asterisks (null) are treated
              `${score.assignment.name.replaceAll("&amp;", "&")} ${score.points === null ? "(missing)" : `(currently ${Math.round((score.points / score.assignment.points) * 100)}%)`}`,
          )}
          actionResult={`If you earned 80% on each, your overall summative grade would become ${Math.floor(summativeAverageAfterActionSteps * 100)}%.`}
        />
      {/if}

      <h2 class="mt-4 text-lg font-semibold text-cyan-700">Formative</h2>
      <ProgressBar
        color="cyan"
        width={`${0.3 * 0.8 * 100}%`}
        average={formativeAverage}
        goalAverage={formativeAverageAfterActionSteps}
        showGoal={formativePointsEarnedAfterActionSteps > formativePointsEarned}
        description="Weighted 30% of term grade"
      />
      {#if formativePointsEarnedAfterActionSteps > formativePointsEarned}
        <ActionSteps
          problemText="You can complete these missing assignments:"
          problemBullets={missingFormatives.map((score) =>
            score.assignment.name.replaceAll("&amp;", "&"),
          )}
          actionResult={`If you turned these in and earned 80% on each, your overall formative grade would become ${Math.floor(formativeAverageAfterActionSteps * 100)}%.`}
        />
      {/if}

      <h2 class="mt-4 text-lg font-semibold">Final Exam</h2>
      <ProgressBar
        color="gray"
        width={`${0.2 * 100}%`}
        description="Weighted 20% of overall grade"
      />
      <p>
        If your grades stay the same for the rest of the year,{" "}
        {passRequirementMessage(examTargetToPass, true)}. Keep in mind that
        future entered grades could change this.
      </p>
      {#if examTargetToPass > 0}
        <p class="mt-2">
          If you completed all the action steps,{" "}
          {passRequirementMessage(examTargetToPassAfterActionSteps)}.
        </p>
      {/if}
    </div>
  {/each}
</div>
