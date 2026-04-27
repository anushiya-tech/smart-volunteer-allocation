import { Volunteer, Task } from "./allocation";

export const seedVolunteers: Volunteer[] = [
  { id: "v1", name: "Aisha Khan", skills: ["First Aid", "Logistics", "Driving"], availability: "Weekends" },
  { id: "v2", name: "Marco Rivera", skills: ["Cooking", "Translation", "Spanish"], availability: "Evenings" },
  { id: "v3", name: "Priya Patel", skills: ["Teaching", "Childcare", "Design"], availability: "Weekdays" },
  { id: "v4", name: "Liam O'Connor", skills: ["Carpentry", "Driving", "Logistics"], availability: "Anytime" },
  { id: "v5", name: "Sofia Müller", skills: ["First Aid", "Counseling", "Teaching"], availability: "Weekends" },
  { id: "v6", name: "Daniel Park", skills: ["Photography", "Social Media", "Design"], availability: "Evenings" },
];

export const seedTasks: Task[] = [
  { id: "t1", title: "Community Health Camp", requiredSkills: ["First Aid", "Logistics"], priority: "High", schedule: "Weekends" },
  { id: "t2", title: "Food Drive Distribution", requiredSkills: ["Cooking", "Driving"], priority: "High", schedule: "Evenings" },
  { id: "t3", title: "Kids Coding Workshop", requiredSkills: ["Teaching", "Childcare"], priority: "Medium", schedule: "Weekdays" },
  { id: "t4", title: "Event Photography", requiredSkills: ["Photography", "Social Media"], priority: "Low", schedule: "Evenings" },
  { id: "t5", title: "Shelter Repair Project", requiredSkills: ["Carpentry"], priority: "Medium", schedule: "Anytime" },
];
