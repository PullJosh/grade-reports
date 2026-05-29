export interface Assignment {
  id: string;
  name: string;
  category: string;
  dueDate: Date;
  points: number;
}

export interface Student {
  id: string;
  name: string;
  skyward?: {
    id: string;
    name: string;
  };
  scores: Record<string, Score>;
}

export interface Score {
  points: number | null;
  missing: boolean;
  comment?: string;
}

export interface Category {
  id: string;
  name: string;
  weight: number;
  skyward?: {
    key: string;
  };
}

export interface Gradebook {
  students: Student[];
  assignments: Assignment[];
  categories: Category[];
}

export const defaultScore: Score = {
  points: null,
  missing: false,
};

function parseCSV(text: string): string[][] {
  return text
    .trim()
    .split("\r")
    .map((line) => parseCSVLine(line));
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(currentCell);
      currentCell = "";
    } else {
      currentCell += char;
    }
  }
  result.push(currentCell);

  return result;
}

function getNiceName(skywardName: string): string {
  const parts = skywardName.split(" ");
  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function parseGradebook(cells: string[][]): Gradebook {
  let assignments: Assignment[] = [];
  let students: Student[] = [];

  let rowIndex = 0;

  const jumpToRowStartingWith = (firstCellValue: string) => {
    while (rowIndex < cells.length && cells[rowIndex]![0] !== firstCellValue) {
      rowIndex++;
    }
  };

  const parseAssignment = () => {
    const id = parseInt(cells[rowIndex]![3]!);
    const name = cells[rowIndex]![1]!;
    jumpToRowStartingWith("Category:");
    const category = cells[rowIndex]![1]!.trim();
    jumpToRowStartingWith("Due Date:");
    const dueDate = new Date(cells[rowIndex]![1]!);
    const maxPoints = parseFloat(cells[rowIndex]![3]!);
    jumpToRowStartingWith("Id");
    rowIndex++;

    const assignment: Assignment = {
      id,
      name,
      category,
      dueDate,
      maxPoints,
    };
    assignments.push(assignment);

    while (rowIndex < cells.length && !isNaN(parseInt(cells[rowIndex]![0]!))) {
      const studentId = parseInt(cells[rowIndex]![0]!);
      const studentSkywardName = cells[rowIndex]![1]!;
      const studentNiceName = getNiceName(studentSkywardName);
      let pointsEarned: number | null = parseFloat(cells[rowIndex]![3]!);
      if (isNaN(pointsEarned)) pointsEarned = null;
      const missing = Boolean(cells[rowIndex]![6]!);
      const comment = cells[rowIndex]![7]! || null;

      let student = students.find((s) => s.id === studentId);
      if (!student) {
        student = {
          id: studentId,
          skywardName: studentSkywardName,
          niceName: studentNiceName,
          scores: [],
        };
        students.push(student);
      }

      student.scores.push({
        assignmentId: id,
        assignment: assignment,
        pointsEarned,
        missing,
        comment,
      });

      rowIndex++;
    }
  };

  while (rowIndex < cells.length) {
    jumpToRowStartingWith("Assignment:");
    if (rowIndex >= cells.length) break;
    parseAssignment();
  }

  return { students, assignments };
}
