import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

const transactionSchema = z.object({
  amount: z.number().positive(),
  category: z.string().min(1),
  type: z.enum(["INCOME", "EXPENSE"]),
  note: z.string().optional(),
  occurredAt: z.string().datetime(),
});

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const { type, from, to } = req.query;
    const where = { userId: req.user.id };
    if (type && ["INCOME", "EXPENSE"].includes(type)) where.type = type;
    if (from || to) {
      where.occurredAt = {};
      if (from) where.occurredAt.gte = new Date(from);
      if (to) where.occurredAt.lte = new Date(to);
    }

    const items = await prisma.transaction.findMany({
      where,
      orderBy: { occurredAt: "desc" },
    });
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = transactionSchema.parse(req.body);
    const created = await prisma.transaction.create({
      data: {
        ...payload,
        amount: payload.amount.toFixed(2),
        occurredAt: new Date(payload.occurredAt),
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
    const payload = transactionSchema.partial().parse(req.body);
    const id = Number(req.params.id);
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ message: "Not found" });

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        ...payload,
        amount: payload.amount ? payload.amount.toFixed(2) : undefined,
        occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : undefined,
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
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ message: "Not found" });

    await prisma.transaction.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
