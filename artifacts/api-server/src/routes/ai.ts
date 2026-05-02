import { Router } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { GenerateProposalContentBody } from "@workspace/api-zod";

const router = Router();

router.post("/ai/generate-proposal-content", async (req, res) => {
  const parsed = GenerateProposalContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error });
    return;
  }

  const {
    niche,
    experienceRange,
    market,
    projectType,
    clientName,
    projectTitle,
    deliverables,
    rates,
  } = parsed.data;

  const deliverablesList = deliverables
    .map((d) => `- ${d.name}: ${d.estimatedHours}h, ${d.revisionRounds} revision round(s)`)
    .join("\n");

  const prompt = `You are writing a professional freelance proposal. Generate two sections:

1. An intro paragraph (2-3 sentences) addressed to ${clientName} for the project "${projectTitle}". The freelancer specializes in ${niche} with ${experienceRange} years of experience serving the ${market} market. Be warm, confident, and professional. Do not use generic filler phrases.

2. A terms section (3-5 bullet points) covering: payment schedule, revision policy (${deliverables[0]?.revisionRounds ?? 2} rounds included), intellectual property transfer upon final payment, project timeline expectations, and cancellation policy. Keep it concise and client-friendly.

Project type: ${projectType}
Rate range: $${rates.hourlyLow}–$${rates.hourlyHigh}/hr (recommended: $${rates.hourlyMid}/hr)
Deliverables:
${deliverablesList}

Respond in this exact JSON format:
{
  "introParagraph": "...",
  "termsSection": "..."
}`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      res.status(500).json({ error: "Unexpected response from AI" });
      return;
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    const result = JSON.parse(jsonMatch[0]) as { introParagraph: string; termsSection: string };
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to generate proposal content");
    res.status(500).json({ error: "Failed to generate proposal content" });
  }
});

export default router;
