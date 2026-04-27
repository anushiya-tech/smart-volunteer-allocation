import { useMemo, useState } from "react";
import { Volunteer, Task, allocate, AllocationResult, Assignment } from "@/lib/allocation";
import { seedVolunteers, seedTasks } from "@/lib/seed";
import { VolunteerForm } from "@/components/VolunteerForm";
import { TaskForm } from "@/components/TaskForm";
import { VolunteerCard } from "@/components/VolunteerCard";
import { TaskCard } from "@/components/TaskCard";
import { StatCard } from "@/components/StatCard";
import { AssignmentsTable } from "@/components/AssignmentsTable";
import { AnalyticsCharts } from "@/components/AnalyticsCharts";
import { Users, ClipboardList, CheckCircle2, AlertTriangle, Sparkles, Loader2, Brain } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const EMPTY_RESULT: AllocationResult = {
  assignments: [],
  unassignedTasks: [],
  unassignedVolunteers: [],
};

const Index = () => {
  const [volunteers, setVolunteers] = useState<Volunteer[]>(seedVolunteers);
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [result, setResult] = useState<AllocationResult>(EMPTY_RESULT);
  const [isMatching, setIsMatching] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [useAI, setUseAI] = useState(true);

  // Invalidate previous results whenever roster/tasks change so the user re-runs matching.
  const inputsKey = useMemo(
    () => JSON.stringify({ v: volunteers.map((v) => v.id), t: tasks.map((t) => t.id) }),
    [volunteers, tasks]
  );
  const [lastRunKey, setLastRunKey] = useState<string | null>(null);
  const stale = hasRun && lastRunKey !== inputsKey;

  const runAIMatching = async (): Promise<AllocationResult> => {
    const { data, error } = await supabase.functions.invoke("smart-match", {
      body: { volunteers, tasks },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);

    const decisions: Array<{
      taskId: string;
      volunteerId: string | null;
      status: "assigned" | "partial" | "unassigned";
      matchedSkills: string[];
      score: number;
      reason: string;
    }> = data?.decisions ?? [];

    const used = new Set<string>();
    const assignments: Assignment[] = [];
    const unassignedTasks: string[] = [];
    for (const d of decisions) {
      if (d.volunteerId && d.status !== "unassigned" && !used.has(d.volunteerId)) {
        used.add(d.volunteerId);
        assignments.push({
          taskId: d.taskId,
          volunteerId: d.volunteerId,
          matchScore: Math.round(d.score),
          matchedSkills: d.matchedSkills ?? [],
          status: d.status,
          reason: d.reason,
        });
      } else {
        unassignedTasks.push(d.taskId);
      }
    }
    const unassignedVolunteers = volunteers.filter((v) => !used.has(v.id)).map((v) => v.id);
    return { assignments, unassignedTasks, unassignedVolunteers };
  };

  const runMatching = async () => {
    if (volunteers.length === 0 || tasks.length === 0) {
      toast({
        title: "Add data first",
        description: "You need at least one volunteer and one task to run smart matching.",
      });
      return;
    }
    setIsMatching(true);
    try {
      const r = useAI ? await runAIMatching() : await new Promise<AllocationResult>((res) => setTimeout(() => res(allocate(volunteers, tasks)), 350));
      setResult(r);
      setHasRun(true);
      setLastRunKey(inputsKey);
      toast({
        title: useAI ? "AI matching complete" : "Smart matching complete",
        description: `${r.assignments.length} assigned · ${r.unassignedTasks.length} unmatched task(s).`,
      });
    } catch (e) {
      console.error(e);
      const msg = e instanceof Error ? e.message : "Matching failed";
      toast({ title: "Matching failed", description: msg, variant: "destructive" });
      // Fallback to local allocation so the user still sees results
      const r = allocate(volunteers, tasks);
      setResult(r);
      setHasRun(true);
      setLastRunKey(inputsKey);
    } finally {
      setIsMatching(false);
    }
  };

  const assignedVolunteerIds = useMemo(
    () => new Set(result.assignments.map((a) => a.volunteerId)),
    [result]
  );
  const assignedTaskIds = useMemo(
    () => new Set(result.assignments.map((a) => a.taskId)),
    [result]
  );

  const coverage = tasks.length
    ? Math.round((result.assignments.length / tasks.length) * 100)
    : 0;

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Badge className="bg-primary/15 text-primary-glow border-primary/30 hover:bg-primary/15 gap-1.5">
              <Sparkles className="h-3 w-3" /> Smart Matching Engine
            </Badge>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
            Volunteer <span className="gradient-text">Resource Allocation</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Coordinate people and impact. Add volunteers and tasks, then run the skill-aware engine to match the right person to the right mission — ranked by priority and availability.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              onClick={runMatching}
              disabled={isMatching}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground shadow-lg"
            >
              {isMatching ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {useAI ? "AI thinking…" : "Matching…"}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" /> Run Smart Matching
                </>
              )}
            </Button>
            <div className="flex items-center gap-2 glass-card px-3 py-2 rounded-md">
              <Brain className="h-4 w-4 text-accent" />
              <Label htmlFor="ai-toggle" className="text-xs cursor-pointer">
                Gemini AI
              </Label>
              <Switch id="ai-toggle" checked={useAI} onCheckedChange={setUseAI} disabled={isMatching} />
            </div>
            {hasRun && !stale && !isMatching && (
              <span className="text-xs text-muted-foreground">
                Last run: {result.assignments.length} assigned · {result.unassignedTasks.length} unmatched
              </span>
            )}
            {stale && !isMatching && (
              <Badge variant="outline" className="border-warning/40 text-warning">
                Roster changed — re-run matching
              </Badge>
            )}
            {!hasRun && !isMatching && (
              <span className="text-xs text-muted-foreground">
                Click to allocate volunteers to tasks.
              </span>
            )}
          </div>
        </header>

        {/* Stat row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard label="Volunteers" value={volunteers.length} icon={Users} accent="primary" hint="In your roster" />
          <StatCard label="Open Tasks" value={tasks.length} icon={ClipboardList} accent="accent" hint="Awaiting allocation" />
          <StatCard
            label="Assigned"
            value={result.assignments.length}
            total={tasks.length}
            icon={CheckCircle2}
            accent="success"
            hint={`${coverage}% task coverage`}
          />
          <StatCard
            label="Unassigned"
            value={result.unassignedTasks.length + result.unassignedVolunteers.length}
            icon={AlertTriangle}
            accent="warning"
            hint={`${result.unassignedTasks.length} tasks · ${result.unassignedVolunteers.length} volunteers`}
          />
        </section>

        {/* Forms */}
        <section className="grid md:grid-cols-2 gap-4 mb-10">
          <VolunteerForm onAdd={(v) => setVolunteers((arr) => [...arr, v])} />
          <TaskForm onAdd={(t) => setTasks((arr) => [...arr, t])} />
        </section>

        {/* Analytics */}
        <section className="mb-10">
          <AnalyticsCharts volunteers={volunteers} tasks={tasks} result={result} />
        </section>

        {/* Assignments */}
        <section className="mb-10">
          <AssignmentsTable
            assignments={result.assignments}
            volunteers={volunteers}
            tasks={tasks}
            unassignedTasks={result.unassignedTasks}
          />
        </section>

        {/* Roster grids */}
        <section className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary-glow" /> Volunteer Roster
              </h2>
              <span className="text-xs text-muted-foreground">{volunteers.length} total</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {volunteers.map((v) => (
                <VolunteerCard
                  key={v.id}
                  volunteer={v}
                  assigned={assignedVolunteerIds.has(v.id)}
                  onRemove={(id) => setVolunteers((arr) => arr.filter((x) => x.id !== id))}
                />
              ))}
              {volunteers.length === 0 && (
                <p className="text-sm text-muted-foreground col-span-full glass-card p-6 text-center rounded-xl">
                  No volunteers yet. Add your first one above.
                </p>
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-accent" /> Tasks & Events
              </h2>
              <span className="text-xs text-muted-foreground">{tasks.length} total</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {tasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  assigned={assignedTaskIds.has(t.id)}
                  onRemove={(id) => setTasks((arr) => arr.filter((x) => x.id !== id))}
                />
              ))}
              {tasks.length === 0 && (
                <p className="text-sm text-muted-foreground col-span-full glass-card p-6 text-center rounded-xl">
                  No tasks yet. Add one to start matching.
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="mt-16 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          Smart Resource Allocation System · Built for volunteer coordinators
        </footer>
      </div>
    </div>
  );
};

export default Index;
