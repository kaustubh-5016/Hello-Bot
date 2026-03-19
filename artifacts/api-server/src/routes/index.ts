import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tasksRouter from "./tasks";
import attendanceRouter from "./attendance";
import motivationRouter from "./motivation";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tasksRouter);
router.use(attendanceRouter);
router.use(motivationRouter);

export default router;
