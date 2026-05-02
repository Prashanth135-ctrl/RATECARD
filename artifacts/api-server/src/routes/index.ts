import { Router, type IRouter } from "express";
import healthRouter from "./health";
import proposalsRouter from "./proposals";
import calculationsRouter from "./calculations";
import aiRouter from "./ai";
import paymentsRouter from "./payments";

const router: IRouter = Router();

router.use(healthRouter);
router.use(proposalsRouter);
router.use(calculationsRouter);
router.use(aiRouter);
router.use(paymentsRouter);

export default router;
