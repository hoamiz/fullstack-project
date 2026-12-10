import { Router } from "express";
import {
  findProjectBySlug,
  getProjectsCount,
  listProjects,
} from "../projects.js";
import { getProjectListSchema } from "./admin.js";

export const projectsRouter = Router();

projectsRouter.get("/", async (req, res, next) => {
  const result = getProjectListSchema.safeParse(req.query);
  if (!result.success) {
    res.status(400).json({ error: "Invalid request query" });
    return;
  }
  const { offset, limit, throw: throwError } = result.data;
  if (throwError === "1" && process.env.NODE_ENV !== "production") {
    next(new Error("day30"));
    return;
  }
  const [projects, total] = await Promise.all([
    listProjects(offset, limit),
    getProjectsCount(),
  ]);
  if (offset >= total) {
    res.status(200).json({
      projects: [],
      offset,
      limit,
      total,
    });
    return;
  }
  res.status(200).json({
    projects: projects ?? [],
    offset,
    limit,
    total: total,
  });
});

projectsRouter.get("/:slug", async (req, res) => {
  const slug = req.params.slug;

  if (typeof slug !== "string") {
    res.status(404).json({ error: "Không tìm thấy project" });
    return;
  }

  const project = await findProjectBySlug(slug);

  if (!project) {
    res.status(404).json({ error: "Không tìm thấy project" });
    return;
  }

  res.json(project);
});
