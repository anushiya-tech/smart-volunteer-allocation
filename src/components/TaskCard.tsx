import { Task } from "@/lib/allocation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, CalendarClock, Flame } from "lucide-react";

interface Props {
  task: Task;
  assigned?: boolean;
  onRemove: (id: string) => void;
}

const priorityStyles: Record<Task["priority"], string> = {
  Urgent: "bg-destructive/20 text-destructive border-destructive/40",
  High: "bg-destructive/15 text-destructive border-destructive/30",
  Medium: "bg-warning/15 text-warning border-warning/30",
  Low: "bg-accent/15 text-accent border-accent/30",
};

export const TaskCard = ({ task, assigned, onRemove }: Props) => {
  return (
    <Card className="glass-card p-4 group hover:border-accent/50 transition-all hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="font-semibold truncate">{task.title}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <CalendarClock className="h-3 w-3" /> {task.schedule}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Badge className={`${priorityStyles[task.priority]} hover:${priorityStyles[task.priority]} gap-1`}>
            <Flame className="h-3 w-3" />
            {task.priority}
          </Badge>
          {assigned ? (
            <Badge className="bg-success/15 text-success border-success/30 hover:bg-success/15">Filled</Badge>
          ) : (
            <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">Open</Badge>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            onClick={() => onRemove(task.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {task.requiredSkills.map((s) => (
          <Badge key={s} variant="outline" className="text-xs font-normal border-primary/30 text-foreground/80">
            {s}
          </Badge>
        ))}
      </div>
    </Card>
  );
};
