import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: number;
  total?: number;
  hint?: string;
  icon: LucideIcon;
  accent?: "primary" | "accent" | "success" | "warning";
}

const accentMap = {
  primary: "from-primary to-primary-glow",
  accent: "from-accent to-primary",
  success: "from-success to-accent",
  warning: "from-warning to-destructive",
} as const;

export const StatCard = ({ label, value, total, hint, icon: Icon, accent = "primary" }: Props) => {
  const pct = total && total > 0 ? Math.round((value / total) * 100) : null;
  return (
    <Card className="glass-card p-5 relative overflow-hidden">
      <div className={`absolute -top-10 -right-10 h-32 w-32 rounded-full bg-gradient-to-br ${accentMap[accent]} opacity-20 blur-2xl`} />
      <div className="flex items-start justify-between mb-3 relative">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
        <div className={`h-9 w-9 rounded-lg bg-gradient-to-br ${accentMap[accent]} flex items-center justify-center`}>
          <Icon className="h-4 w-4 text-background" />
        </div>
      </div>
      <div className="flex items-baseline gap-2 relative">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
        {total !== undefined && <span className="text-sm text-muted-foreground">/ {total}</span>}
      </div>
      {pct !== null && (
        <div className="mt-3 space-y-1.5 relative">
          <Progress value={pct} className="h-1.5" />
          <p className="text-xs text-muted-foreground">{hint ?? `${pct}% allocated`}</p>
        </div>
      )}
      {pct === null && hint && <p className="text-xs text-muted-foreground mt-2 relative">{hint}</p>}
    </Card>
  );
};
