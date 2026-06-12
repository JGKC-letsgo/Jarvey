import { Router, type IRouter } from "express";
import healthRouter from "./health";
import mattersRouter from "./matters";
import documentsRouter from "./documents";
import researchRouter from "./research";
import dueDiligenceRouter from "./due_diligence";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(mattersRouter);
router.use(documentsRouter);
router.use(researchRouter);
router.use(dueDiligenceRouter);
router.use(dashboardRouter);

export default router;
