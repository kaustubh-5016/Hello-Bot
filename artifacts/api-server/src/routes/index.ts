import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tasksRouter from "./tasks";
import attendanceRouter from "./attendance";
import motivationRouter from "./motivation";
import roadmapsRouter from "./roadmaps";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tasksRouter);
router.use(attendanceRouter);
router.use(motivationRouter);
router.use(roadmapsRouter);

export default router;
