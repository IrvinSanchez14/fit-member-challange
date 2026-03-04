import { Router } from "express";
import * as plansController from "../controllers/plans.controller.js";

const router = Router();

router.get("/", plansController.list);

export default router;
