import { Router } from "express";
import { db } from "@workspace/db";
import { proposalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { CreateProposalBody, UpdateProposalBody, GetProposalParams, DeleteProposalParams, GetProposalByShareTokenParams } from "@workspace/api-zod";

const router = Router();

router.get("/proposals", async (req, res) => {
  try {
    const proposals = await db
      .select()
      .from(proposalsTable)
      .orderBy(proposalsTable.createdAt);
    res.json(proposals);
  } catch (err) {
    req.log.error({ err }, "Failed to list proposals");
    res.status(500).json({ error: "Failed to list proposals" });
  }
});

router.post("/proposals", async (req, res) => {
  const parsed = CreateProposalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error });
    return;
  }
  const body = parsed.data;
  const id = randomUUID();
  const shareToken = randomUUID();

  try {
    const [proposal] = await db
      .insert(proposalsTable)
      .values({
        id,
        shareToken,
        clientName: body.clientName,
        projectTitle: body.projectTitle,
        niche: body.niche,
        experienceRange: body.experienceRange,
        market: body.market,
        projectType: body.projectType,
        deliverables: body.deliverables ?? [],
        rates: body.rates,
        introParagraph: body.introParagraph ?? null,
        termsSection: body.termsSection ?? null,
        status: body.status ?? "draft",
      })
      .returning();
    res.status(201).json(proposal);
  } catch (err) {
    req.log.error({ err }, "Failed to create proposal");
    res.status(500).json({ error: "Failed to create proposal" });
  }
});

router.get("/proposals/:id", async (req, res) => {
  const parsed = GetProposalParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  try {
    const [proposal] = await db
      .select()
      .from(proposalsTable)
      .where(eq(proposalsTable.id, parsed.data.id));
    if (!proposal) {
      res.status(404).json({ error: "Proposal not found" });
      return;
    }
    res.json(proposal);
  } catch (err) {
    req.log.error({ err }, "Failed to get proposal");
    res.status(500).json({ error: "Failed to get proposal" });
  }
});

router.put("/proposals/:id", async (req, res) => {
  const paramsParsed = GetProposalParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const bodyParsed = UpdateProposalBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body", details: bodyParsed.error });
    return;
  }
  const updates: Record<string, unknown> = { ...bodyParsed.data, updatedAt: new Date() };
  try {
    const [proposal] = await db
      .update(proposalsTable)
      .set(updates)
      .where(eq(proposalsTable.id, paramsParsed.data.id))
      .returning();
    if (!proposal) {
      res.status(404).json({ error: "Proposal not found" });
      return;
    }
    res.json(proposal);
  } catch (err) {
    req.log.error({ err }, "Failed to update proposal");
    res.status(500).json({ error: "Failed to update proposal" });
  }
});

router.delete("/proposals/:id", async (req, res) => {
  const parsed = DeleteProposalParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  try {
    await db.delete(proposalsTable).where(eq(proposalsTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete proposal");
    res.status(500).json({ error: "Failed to delete proposal" });
  }
});

router.get("/proposals/:id/share", async (req, res) => {
  const parsed = GetProposalByShareTokenParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  try {
    const [proposal] = await db
      .select()
      .from(proposalsTable)
      .where(eq(proposalsTable.shareToken, parsed.data.id));
    if (!proposal) {
      res.status(404).json({ error: "Proposal not found" });
      return;
    }
    res.json(proposal);
  } catch (err) {
    req.log.error({ err }, "Failed to get proposal by share token");
    res.status(500).json({ error: "Failed to get proposal" });
  }
});

export default router;
