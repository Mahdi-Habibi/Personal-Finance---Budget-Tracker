import { Router } from "express";
import { prisma } from "../db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

function bucketKey(date, period) {
  const d = new Date(date);
  if (period === "weekly") {
    const onejan = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7);
    return `${d.getFullYear()}-W${week}`;
  }
  if (period === "yearly") return `${d.getFullYear()}`;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${month}`;
}

function linearRegression(points) {
  const n = points.length;
  if (n === 0) return null;
  const sumX = points.reduce((acc, [x]) => acc + x, 0);
  const sumY = points.reduce((acc, [, y]) => acc + y, 0);
  const sumXY = points.reduce((acc, [x, y]) => acc + x * y, 0);
  const sumX2 = points.reduce((acc, [x]) => acc + x * x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX || 1);
  const intercept = sumY / n - slope * (sumX / n);
  const nextX = n + 1;
  return slope * nextX + intercept;
}

router.get("/summary", async (req, res, next) => {
  try {
    const period = ["weekly", "yearly"].includes(req.query.period) ? req.query.period : "monthly";
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.id },
      orderBy: { occurredAt: "asc" },
    });

    const totals = { income: 0, expense: 0, net: 0 };
    const byCategory = {};
    const byPeriod = {};

    for (const tx of transactions) {
      const amount = Number(tx.amount);
      if (tx.type === "INCOME") totals.income += amount;
      else totals.expense += amount;
      totals.net = totals.income - totals.expense;

      const categoryKey = `${tx.type}:${tx.category}`;
      byCategory[categoryKey] = (byCategory[categoryKey] || 0) + amount;

      const periodKey = bucketKey(tx.occurredAt, period);
      if (!byPeriod[periodKey]) byPeriod[periodKey] = { income: 0, expense: 0 };
      byPeriod[periodKey][tx.type === "INCOME" ? "income" : "expense"] += amount;
    }

    return res.json({ totals, byCategory, byPeriod });
  } catch (err) {
    return next(err);
  }
});

router.get("/prediction", async (req, res, next) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.id, type: "EXPENSE" },
      orderBy: { occurredAt: "asc" },
    });

    const monthMap = new Map();
    transactions.forEach((tx) => {
      const key = bucketKey(tx.occurredAt, "monthly");
      monthMap.set(key, (monthMap.get(key) || 0) + Number(tx.amount));
    });
    const sortedKeys = Array.from(monthMap.keys()).sort();
    const points = sortedKeys.map((key, idx) => [idx + 1, monthMap.get(key)]);
    const predicted = linearRegression(points);

    return res.json({
      predictedMonthlyExpense: predicted ? Number(predicted.toFixed(2)) : null,
      points,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
