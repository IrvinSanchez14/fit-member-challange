import { Router } from "express";
import { z } from "zod";
import * as membersController from "../controllers/members.controller.js";
import { validate } from "../middleware/validate.js";
import { validateUUID } from "../middleware/validateUUID.js";

const router = Router();

const createMemberSchema = z.object({
  email: z.string().email("Invalid email address"),
  first_name: z.string().min(1, "First name is required").max(100),
  last_name: z.string().min(1, "Last name is required").max(100),
  phone: z.string().max(20).optional(),
});

router.post("/", validate(createMemberSchema), membersController.create);
router.get("/", membersController.list);
router.get("/:id", validateUUID("id"), membersController.getSummary);

export default router;
