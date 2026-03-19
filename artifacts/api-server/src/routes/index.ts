import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tasksRouter from "./tasks";
import attendanceRouter from "./attendance";
import motivationRouter from "./motivation";
import roadmapsRouter from "./roadmaps";
import leetcodeRouter from "./leetcode";
import habitsRouter from "./habits";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tasksRouter);
router.use(attendanceRouter);
router.use(motivationRouter);
router.use(roadmapsRouter);
router.use(leetcodeRouter);
router.use(habitsRouter);
router.use(analyticsRouter);

export default router;
