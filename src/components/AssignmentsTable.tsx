import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Volunteer, Task, Assignment } from "@/lib/allocation";
import { ArrowRight, Sparkles } from "lucide-react";

interface Props {
  assignments: Assignment[];
  volunteers: Volunteer[];
  tasks: Task[];
  unassignedTasks: string[];
}

export const AssignmentsTable = ({ assignments, volunteers, tasks, unassignedTasks }: Props) => {
  const vMap = new Map(volunteers.map((v) => [v.id, v]));
  const tMap = new Map(tasks.map((t) => [t.id, t]));

  return (
    <Card className="glass-card overflow-hidden">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" />
          <h3 className="font-semibold">Smart Assignments</h3>
        </div>
        <p className="text-xs text-muted-foreground">{assignments.length} matched · {unassignedTasks.length} open</p>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-xs uppercase tracking-wider">Task</TableHead>
              <TableHead className="text-xs uppercase tracking-wider">Volunteer</TableHead>
              <TableHead className="text-xs uppercase tracking-wider">Matched Skills</TableHead>
              <TableHead className="text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-xs uppercase tracking-wider text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignments.map((a) => {
              const t = tMap.get(a.taskId);
              const v = vMap.get(a.volunteerId);
              if (!t || !v) return null;
              const status = a.status ?? "assigned";
              const statusBadge =
                status === "partial"
                  ? "bg-warning/15 text-warning border-warning/30"
                  : "bg-success/15 text-success border-success/30";
              return (
                <TableRow key={a.taskId} className="border-border">
                  <TableCell>
                    <div className="font-medium">{t.title}</div>
                    <div className="text-xs text-muted-foreground">{t.priority} priority · {t.schedule}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ArrowRight className="h-3.5 w-3.5 text-accent" />
                      <div>
                        <div className="font-medium">{v.name}</div>
                        <div className="text-xs text-muted-foreground">{v.availability}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {a.matchedSkills.map((s) => (
                        <Badge key={s} className="bg-success/15 text-success border-success/30 hover:bg-success/15 text-xs font-normal">
                          {s}
                        </Badge>
                      ))}
                    </div>
                    {a.reason && <div className="text-xs text-muted-foreground mt-1 max-w-xs">{a.reason}</div>}
                  </TableCell>
                  <TableCell>
                    <Badge className={`${statusBadge} hover:${statusBadge} capitalize`}>{status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-mono font-semibold gradient-text">{a.matchScore}</span>
                  </TableCell>
                </TableRow>
              );
            })}
            {unassignedTasks.map((id) => {
              const t = tMap.get(id);
              if (!t) return null;
              return (
                <TableRow key={id} className="border-border opacity-70">
                  <TableCell>
                    <div className="font-medium">{t.title}</div>
                    <div className="text-xs text-muted-foreground">{t.priority} priority · {t.schedule}</div>
                  </TableCell>
                  <TableCell colSpan={2}>
                    <Badge variant="outline" className="border-warning/40 text-warning">No suitable volunteer</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="border-destructive/40 text-destructive">Unassigned</Badge>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground font-mono">—</TableCell>
                </TableRow>
              );
            })}
            {assignments.length === 0 && unassignedTasks.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                  Add tasks and volunteers to see smart assignments.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
