export type Volunteer = {
  id: string;
  name: string;
  email?: string;
  skills: string[];
  availability: "Weekdays" | "Weekends" | "Evenings" | "Anytime";
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  requiredSkills: string[];
  priority: "Low" | "Medium" | "High" | "Urgent";
  schedule: "Weekdays" | "Weekends" | "Evenings" | "Anytime";
};

export type Assignment = {
  taskId: string;
  volunteerId: string;
  matchScore: number;
  matchedSkills: string[];
  status?: "assigned" | "partial" | "unassigned";
  reason?: string;
};

export type AllocationResult = {
  assignments: Assignment[];
  unassignedTasks: string[];
  unassignedVolunteers: string[];
};

const priorityWeight = { High: 3, Medium: 2, Low: 1 } as const;

function availabilityMatch(vAvail: Volunteer["availability"], tSched: Task["schedule"]) {
  if (vAvail === "Anytime" || tSched === "Anytime") return true;
  return vAvail === tSched;
}

function scoreMatch(volunteer: Volunteer, task: Task): { score: number; matched: string[] } {
  const vSkills = new Set(volunteer.skills.map((s) => s.toLowerCase().trim()));
  const matched = task.requiredSkills.filter((s) => vSkills.has(s.toLowerCase().trim()));
  if (matched.length === 0) return { score: 0, matched: [] };
  const coverage = matched.length / task.requiredSkills.length;
  const availBonus = availabilityMatch(volunteer.availability, task.schedule) ? 0.25 : 0;
  const score = coverage * 100 + availBonus * 100;
  return { score, matched };
}

/**
 * Greedy "AI-like" allocation:
 * - Sort tasks by priority (High first)
 * - For each task, pick the highest-scoring still-available volunteer
 */
export function allocate(volunteers: Volunteer[], tasks: Task[]): AllocationResult {
  const sortedTasks = [...tasks].sort(
    (a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]
  );
  const usedVolunteers = new Set<string>();
  const assignments: Assignment[] = [];
  const unassignedTasks: string[] = [];

  for (const task of sortedTasks) {
    let best: { v: Volunteer; score: number; matched: string[] } | null = null;
    for (const v of volunteers) {
      if (usedVolunteers.has(v.id)) continue;
      const { score, matched } = scoreMatch(v, task);
      if (score > 0 && (!best || score > best.score)) {
        best = { v, score, matched };
      }
    }
    if (best) {
      usedVolunteers.add(best.v.id);
      assignments.push({
        taskId: task.id,
        volunteerId: best.v.id,
        matchScore: Math.round(best.score),
        matchedSkills: best.matched,
      });
    } else {
      unassignedTasks.push(task.id);
    }
  }

  const unassignedVolunteers = volunteers
    .filter((v) => !usedVolunteers.has(v.id))
    .map((v) => v.id);

  return { assignments, unassignedTasks, unassignedVolunteers };
}
