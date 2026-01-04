import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

const goalSchema = z.object({
  name: z.string().min(1),
  targetAmount: z.number().positive(),
  currentAmount: z.number().nonnegative().optional(),
  deadline: z.string().datetime().nullable().optional(),
});

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const items = await prisma.goal.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = goalSchema.parse(req.body);
    const created = await prisma.goal.create({
      data: {
        ...payload,
        targetAmount: payload.targetAmount.toFixed(2),
        currentAmount: payload.currentAmount?.toFixed(2) ?? "0",
        deadline: payload.deadline ? new Date(payload.deadline) : null,
        userId: req.user.id,
      },
    });
    return res.status(201).json({ item: created });
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const payload = goalSchema.partial().parse(req.body);
    const id = Number(req.params.id);
    const existing = await prisma.goal.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ message: "Not found" });

    const updated = await prisma.goal.update({
      where: { id },
      data: {
        ...payload,
        targetAmount: payload.targetAmount ? payload.targetAmount.toFixed(2) : undefined,
        currentAmount: payload.currentAmount ? payload.currentAmount.toFixed(2) : undefined,
        deadline: payload.deadline === null ? null : payload.deadline ? new Date(payload.deadline) : undefined,
      },
    });
    return res.json({ item: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.goal.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ message: "Not found" });
    await prisma.goal.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
