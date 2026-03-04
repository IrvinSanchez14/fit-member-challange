import { Router } from "express";
import membersRoutes from "./members.routes.js";
import plansRoutes from "./plans.routes.js";
import membershipsRoutes from "./memberships.routes.js";

export const router = Router();

router.use("/members", membersRoutes);
router.use("/plans", plansRoutes);
// Membership and check-in routes are nested under /members/:id
router.use("/members", membershipsRoutes);
