import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type Volunteer = {
  id: string;
  name: string;
  email?: string;
  skills: string[];
  availability: string;
};
type Task = {
  id: string;
  title: string;
  description?: string;
  requiredSkills: string[];
  priority: "Urgent" | "High" | "Medium" | "Low";
  schedule: string;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { volunteers, tasks } = (await req.json()) as {
      volunteers: Volunteer[];
      tasks: Task[];
    };

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!Array.isArray(volunteers) || !Array.isArray(tasks)) {
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are an expert volunteer-coordination AI. You assign volunteers to tasks based on:
- Skill match (treat similar skills as equivalent: e.g. "teaching" ≈ "tutoring", "driving" ≈ "transport", "first aid" ≈ "medical").
- Availability vs task schedule ("Anytime" matches anything).
- Task priority (Urgent > High > Medium > Low) — fill higher priority first.
- Each volunteer can be assigned to AT MOST ONE task.
- Some tasks may remain unassigned if no suitable volunteer exists.
For each task, produce: status ("assigned" | "partial" | "unassigned"), volunteerId (or null), matchedSkills array, score 0-100, and a one-sentence reason.`;

    const userPrompt = `Volunteers:\n${JSON.stringify(volunteers, null, 2)}\n\nTasks:\n${JSON.stringify(tasks, null, 2)}\n\nReturn one decision per task.`;

    const tools = [
      {
        type: "function",
        function: {
          name: "submit_assignments",
          description: "Submit the final volunteer-to-task assignments.",
          parameters: {
            type: "object",
            properties: {
              decisions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    taskId: { type: "string" },
                    volunteerId: { type: ["string", "null"] },
                    status: { type: "string", enum: ["assigned", "partial", "unassigned"] },
                    matchedSkills: { type: "array", items: { type: "string" } },
                    score: { type: "number" },
                    reason: { type: "string" },
                  },
                  required: ["taskId", "volunteerId", "status", "matchedSkills", "score", "reason"],
                  additionalProperties: false,
                },
              },
            },
            required: ["decisions"],
            additionalProperties: false,
          },
        },
      },
    ];

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "submit_assignments" } },
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Lovable workspace settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiResp.text();
      console.error("AI gateway error:", aiResp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiResp.json();
    const toolCall = data?.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      console.error("No tool call in response", JSON.stringify(data));
      return new Response(JSON.stringify({ error: "AI did not return structured output" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = JSON.parse(toolCall.function.arguments);
    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("smart-match error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
