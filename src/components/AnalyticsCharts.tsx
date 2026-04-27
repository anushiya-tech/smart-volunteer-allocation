import { Card } from "@/components/ui/card";
import { Volunteer, Task, AllocationResult } from "@/lib/allocation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { BarChart3, PieChart as PieIcon } from "lucide-react";

interface Props {
  volunteers: Volunteer[];
  tasks: Task[];
  result: AllocationResult;
}

const PRIORITY_ORDER = ["Urgent", "High", "Medium", "Low"] as const;
const PRIORITY_COLORS: Record<string, string> = {
  Urgent: "hsl(var(--destructive))",
  High: "hsl(var(--accent))",
  Medium: "hsl(var(--warning))",
  Low: "hsl(var(--primary))",
};

export const AnalyticsCharts = ({ volunteers, tasks, result }: Props) => {
  // Skill demand vs supply
  const skillMap = new Map<string, { demand: number; supply: number }>();
  for (const t of tasks) {
    for (const s of t.requiredSkills) {
      const k = s.trim();
      if (!k) continue;
      const e = skillMap.get(k) ?? { demand: 0, supply: 0 };
      e.demand += 1;
      skillMap.set(k, e);
    }
  }
  for (const v of volunteers) {
    for (const s of v.skills) {
      const k = s.trim();
      if (!k) continue;
      const e = skillMap.get(k) ?? { demand: 0, supply: 0 };
      e.supply += 1;
      skillMap.set(k, e);
    }
  }
  const skillData = Array.from(skillMap.entries())
    .map(([skill, v]) => ({ skill, ...v }))
    .sort((a, b) => b.demand + b.supply - (a.demand + a.supply))
    .slice(0, 8);

  // Priority coverage pie
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const assignedSet = new Set(result.assignments.map((a) => a.taskId));
  const priorityData = PRIORITY_ORDER.map((p) => {
    const total = tasks.filter((t) => t.priority === p).length;
    const covered = tasks.filter((t) => t.priority === p && assignedSet.has(t.id)).length;
    return { priority: p, total, covered, uncovered: total - covered };
  }).filter((d) => d.total > 0);

  const pieData = priorityData.map((d) => ({
    name: d.priority,
    value: d.total,
    covered: d.covered,
  }));

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <Card className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-primary-glow" />
          <h3 className="font-semibold">Skill Demand vs Supply</h3>
        </div>
        {skillData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-12 text-center">Add tasks and volunteers to see skill analytics.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={skillData}>
              <XAxis dataKey="skill" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="demand" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="supply" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <PieIcon className="h-4 w-4 text-accent" />
          <h3 className="font-semibold">Priority Coverage</h3>
        </div>
        {pieData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-12 text-center">Add tasks to see priority coverage.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 items-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={PRIORITY_COLORS[d.name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {priorityData.map((d) => {
                const pct = d.total ? Math.round((d.covered / d.total) * 100) : 0;
                return (
                  <div key={d.priority} className="text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: PRIORITY_COLORS[d.priority] }}
                        />
                        {d.priority}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {d.covered}/{d.total} · {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: PRIORITY_COLORS[d.priority] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
