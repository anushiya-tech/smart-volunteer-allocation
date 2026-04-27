import { useState } from "react";
import { Task } from "@/lib/allocation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListPlus } from "lucide-react";
import { toast } from "sonner";

interface Props {
  onAdd: (t: Task) => void;
}

export const TaskForm = ({ onAdd }: Props) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [schedule, setSchedule] = useState<Task["schedule"]>("Anytime");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !skills.trim()) {
      toast.error("Please add a title and required skills.");
      return;
    }
    onAdd({
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim() || undefined,
      requiredSkills: skills.split(",").map((s) => s.trim()).filter(Boolean),
      priority,
      schedule,
    });
    setTitle("");
    setDescription("");
    setSkills("");
    setPriority("Medium");
    setSchedule("Anytime");
    toast.success("Task added");
  };

  return (
    <Card className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-primary flex items-center justify-center">
          <ListPlus className="h-4 w-4 text-accent-foreground" />
        </div>
        <h3 className="font-semibold">Add Task</h3>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="ttitle" className="text-xs uppercase tracking-wide text-muted-foreground">Title</Label>
          <Input id="ttitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Beach Cleanup" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tdesc" className="text-xs uppercase tracking-wide text-muted-foreground">Description</Label>
          <Input id="tdesc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief context for the AI matcher" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tskills" className="text-xs uppercase tracking-wide text-muted-foreground">Required skills</Label>
          <Input id="tskills" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Logistics, Driving" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as Task["priority"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Schedule</Label>
            <Select value={schedule} onValueChange={(v) => setSchedule(v as Task["schedule"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Anytime">Anytime</SelectItem>
                <SelectItem value="Weekdays">Weekdays</SelectItem>
                <SelectItem value="Weekends">Weekends</SelectItem>
                <SelectItem value="Evenings">Evenings</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" className="w-full bg-gradient-to-r from-accent to-primary hover:opacity-90 text-accent-foreground border-0">
          Add Task
        </Button>
      </form>
    </Card>
  );
};
