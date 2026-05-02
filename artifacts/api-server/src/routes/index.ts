import { Router, type IRouter } from "express";
import healthRouter from "./health";
import proposalsRouter from "./proposals";
import calculationsRouter from "./calculations";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(proposalsRouter);
router.use(calculationsRouter);
router.use(aiRouter);

export default router;
