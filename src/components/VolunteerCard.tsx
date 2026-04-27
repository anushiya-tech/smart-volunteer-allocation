import { Volunteer } from "@/lib/allocation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, Clock, User } from "lucide-react";

interface Props {
  volunteer: Volunteer;
  assigned?: boolean;
  onRemove: (id: string) => void;
}

export const VolunteerCard = ({ volunteer, assigned, onRemove }: Props) => {
  return (
    <Card className="glass-card p-4 group hover:border-primary/50 transition-all hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shrink-0">
            <User className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate">{volunteer.name}</p>
            {volunteer.email && (
              <p className="text-xs text-muted-foreground truncate">{volunteer.email}</p>
            )}
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3" /> {volunteer.availability}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {assigned ? (
            <Badge className="bg-success/15 text-success border-success/30 hover:bg-success/15">Assigned</Badge>
          ) : (
            <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">Idle</Badge>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            onClick={() => onRemove(volunteer.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {volunteer.skills.map((s) => (
          <Badge key={s} variant="secondary" className="text-xs font-normal">
            {s}
          </Badge>
        ))}
      </div>
    </Card>
  );
};
