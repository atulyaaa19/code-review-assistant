import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { runCodeReview } from "./reviewService";

const app = express();
const prisma = new PrismaClient();

// middleware
app.use(cors());
app.use(express.json());

// file upload storage
const upload = multer({ dest: path.join(process.cwd(), "uploads") });

// API: upload files & run review
app.post("/api/reviews", upload.array("files", 20), async (req, res) => {
  try {
    const projectName = req.body.projectName || "Untitled";
    const tags = req.body.tags ? JSON.parse(req.body.tags) : [];

    const filePaths = (req.files as Express.Multer.File[]).map(f => f.path);

    const { report, model } = await runCodeReview({
      projectName,
      filePaths,
      tags
    });

    const review = await prisma.review.create({
      data: {
        projectName,
        model,
        tags,
        filePaths,
        summary: report.summary,
        scores: report.scores,
        suggestions: report.suggestions,
        rawReport: report
      }
    });

    res.json({ id: review.id, report });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message || "Something went wrong" });
  }
});

// API: list all reviews
app.get("/api/reviews", async (_req, res) => {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      projectName: true,
      createdAt: true,
      summary: true,
      scores: true,
      tags: true,
      model: true
    }
  });
  res.json(reviews);
});

// API: get review by id
app.get("/api/reviews/:id", async (req, res) => {
  const review = await prisma.review.findUnique({
    where: { id: req.params.id }
  });
  if (!review) return res.status(404).json({ error: "Not found" });
  res.json(review);
});

// start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
