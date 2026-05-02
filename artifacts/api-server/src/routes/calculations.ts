import { Router } from "express";
import { db } from "@workspace/db";
import { calculationsTable, proposalsTable } from "@workspace/db";
import { desc, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { SaveCalculationBody } from "@workspace/api-zod";

const router = Router();

router.get("/calculations", async (req, res) => {
  try {
    const calculations = await db
      .select()
      .from(calculationsTable)
      .orderBy(desc(calculationsTable.createdAt))
      .limit(50);
    res.json(calculations);
  } catch (err) {
    req.log.error({ err }, "Failed to list calculations");
    res.status(500).json({ error: "Failed to list calculations" });
  }
});

router.post("/calculations", async (req, res) => {
  const parsed = SaveCalculationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error });
    return;
  }
  const body = parsed.data;
  const id = randomUUID();

  try {
    const [calculation] = await db
      .insert(calculationsTable)
      .values({
        id,
        niche: body.niche,
        experienceRange: body.experienceRange,
        market: body.market,
        projectType: body.projectType,
        rates: body.rates,
        label: body.label ?? null,
      })
      .returning();
    res.status(201).json(calculation);
  } catch (err) {
    req.log.error({ err }, "Failed to save calculation");
    res.status(500).json({ error: "Failed to save calculation" });
  }
});

router.get("/calculations/stats", async (req, res) => {
  try {
    const [calcCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(calculationsTable);

    const [proposalCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(proposalsTable);

    const calculations = await db
      .select()
      .from(calculationsTable)
      .orderBy(desc(calculationsTable.createdAt))
      .limit(50);

    let avgHourlyMid = 0;
    if (calculations.length > 0) {
      const sum = calculations.reduce((acc, c) => {
        const rates = c.rates as { hourlyMid?: number };
        return acc + (rates.hourlyMid ?? 0);
      }, 0);
      avgHourlyMid = Math.round(sum / calculations.length);
    }

    const nicheCounts: Record<string, number> = {};
    const marketCounts: Record<string, number> = {};
    for (const c of calculations) {
      nicheCounts[c.niche] = (nicheCounts[c.niche] ?? 0) + 1;
      marketCounts[c.market] = (marketCounts[c.market] ?? 0) + 1;
    }

    const mostCommonNiche = Object.entries(nicheCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "dev";
    const mostCommonMarket = Object.entries(marketCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "US";

    res.json({
      totalCalculations: calcCount?.count ?? 0,
      totalProposals: proposalCount?.count ?? 0,
      avgHourlyMid,
      mostCommonNiche,
      mostCommonMarket,
      recentCalculations: calculations.slice(0, 5),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get calculation stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

export default router;
