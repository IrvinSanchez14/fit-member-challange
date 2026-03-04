import { Router } from "express";
import { z } from "zod";
import * as membershipsController from "../controllers/memberships.controller.js";
import * as checkInsController from "../controllers/checkIns.controller.js";
import { validate } from "../middleware/validate.js";
import { validateUUID } from "../middleware/validateUUID.js";

const router = Router();

const assignMembershipSchema = z.object({
  plan_id: z.string().uuid("Invalid plan ID"),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD format"),
});

router.post("/:id/memberships", validateUUID("id"), validate(assignMembershipSchema), membershipsController.assign);
router.patch("/:id/memberships/:mid/cancel", validateUUID("id", "mid"), membershipsController.cancel);
router.post("/:id/check-ins", validateUUID("id"), checkInsController.create);

export default router;
