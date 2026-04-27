import { useState } from "react";
import { Volunteer } from "@/lib/allocation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

interface Props {
  onAdd: (v: Volunteer) => void;
}

export const VolunteerForm = ({ onAdd }: Props) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [skills, setSkills] = useState("");
  const [availability, setAvailability] = useState<Volunteer["availability"]>("Anytime");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !skills.trim()) {
      toast.error("Please add a name and at least one skill.");
      return;
    }
    onAdd({
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim() || undefined,
      skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
      availability,
    });
    setName("");
    setEmail("");
    setSkills("");
    setAvailability("Anytime");
    toast.success("Volunteer added");
  };

  return (
    <Card className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
          <UserPlus className="h-4 w-4 text-primary-foreground" />
        </div>
        <h3 className="font-semibold">Add Volunteer</h3>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="vname" className="text-xs uppercase tracking-wide text-muted-foreground">Name</Label>
          <Input id="vname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="vemail" className="text-xs uppercase tracking-wide text-muted-foreground">Email</Label>
          <Input id="vemail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="vskills" className="text-xs uppercase tracking-wide text-muted-foreground">Skills (comma separated)</Label>
          <Input id="vskills" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="First Aid, Driving" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Availability</Label>
          <Select value={availability} onValueChange={(v) => setAvailability(v as Volunteer["availability"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Anytime">Anytime</SelectItem>
              <SelectItem value="Weekdays">Weekdays</SelectItem>
              <SelectItem value="Weekends">Weekends</SelectItem>
              <SelectItem value="Evenings">Evenings</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="w-full bg-gradient-to-r from-primary to-primary-glow hover:opacity-90 text-primary-foreground border-0">
          Add Volunteer
        </Button>
      </form>
    </Card>
  );
};
