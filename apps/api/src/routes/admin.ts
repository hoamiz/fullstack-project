import { Router } from "express";
import {
  getAdminProjects,
  getAdminProjectsCount,
  requireAdmin,
  requireUser,
} from "../require-admin.js";
import { z } from "zod";
import {
  createProject,
  updateProjectContent,
  updateProject,
  deleteProject,
  updateProjectSortOrder,
} from "../projects.js";
import {
  getLatestAnalyticsPeriod,
  getTotalPageViews,
  getPageViewsByDay,
  getAllProjects,
  resetAnalyticsPeriod,
} from "../analytics.js";

const projectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(1)
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(5000),
    status: z.enum(["draft", "published"]).default("draft"),
  })
  .strict();
const statusSchema = z
  .object({
    status: z.enum(["draft", "published"]),
  })
  .strict();

const updateProjectSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    summary: z.string().trim().min(1).max(300),
    description: z.string().trim().min(1).max(20000),
    stack: z.array(z.string().trim().min(1).max(40)).max(12),
    year: z.int().min(1990).max(2100),
  })
  .strict();
const directionSchema = z
  .object({
    direction: z.literal("up"),
  })
  .strict();

export const getProjectListSchema = z
  .object({
    offset: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    throw: z.optional(z.string()),
  })
  .strict();

export const adminRouter = Router();

adminRouter.get("/whoami", requireUser, requireAdmin, (_req, res) => {
  res.status(204).end();
});

adminRouter.post("/projects", requireUser, requireAdmin, async (req, res) => {
  const result = projectSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { slug, title, description, status } = result.data;
  const summary =
    description.length > 160 ? description.substring(0, 160) : description;
  const stack: string[] = [];
  const year = new Date().getUTCFullYear();
  //form chưa gửi fileds này, API tự điền
  const { success, data, statusCode, message } = await createProject({
    slug,
    title,
    summary,
    description,
    stack,
    year,
    status,
  });
  if (!success) {
    res.status(statusCode).json({ error: message });
    return;
  }
  res.status(201).json({
    slug: data?.slug,
    title: data?.title,
    status: data?.status,
  });
});

adminRouter.patch(
  "/projects/:slug",
  requireUser,
  requireAdmin,
  async (req, res) => {
    const result = statusSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const { status } = result.data;

    const project = await updateProject(req.params.slug as string, status);
    if (!project) {
      res.status(404).json({ error: "Không tìm thấy project" });
      return;
    }
    res.status(200).json({
      slug: project.slug,
      status: project.status,
    });
  },
);

adminRouter.get("/projects", requireUser, requireAdmin, async (req, res) => {
  const result = getProjectListSchema.safeParse(req.query);
  if (!result.success) {
    res.status(400).json({ error: "Invalid request query" });
    return;
  }
  const { offset, limit } = result.data;

  const [projects, total] = await Promise.all([
    getAdminProjects(offset, limit),
    getAdminProjectsCount(),
  ]);
  res.status(200).json({
    offset,
    limit,
    total,
    projects:
      projects?.map((project) => ({
        slug: project.slug,
        title: project.title,
        summary: project.summary,
        description: project.description,
        stack: project.stack,
        year: project.year,
        status: project.status,
      })) ?? [],
  });
});

adminRouter.get(
  "/analytics",
  requireUser,
  requireAdmin,
  async (req, res, next) => {
    try {
      const started_at = await getLatestAnalyticsPeriod();

      const total = await getTotalPageViews(started_at);
      const byDay = await getPageViewsByDay(started_at);
      const projects = await getAllProjects();
      const analytics = {
        total,
        byDay,
        projects,
      };
      res.status(200).json(analytics);
      return;
    } catch (error) {
      next(error);
      return;
    }
  },
);

adminRouter.post(
  "/analytics",
  requireUser,
  requireAdmin,
  async (req, res, next) => {
    try {
      const actor_user_id = req.session.userId;
      if (!actor_user_id) {
        res.status(401).json({ error: "Không được phép" });
        return;
      }
      await resetAnalyticsPeriod(actor_user_id as string);
      res.status(204).end();
      return;
    } catch (error) {
      next(error);
      return;
    }
  },
);
adminRouter.put(
  "/projects/:slug",
  requireUser,
  requireAdmin,
  async (req, res) => {
    const result = updateProjectSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const { title, summary, description, stack, year } = result.data;
    const { status, slug } = req.body;
    if (status !== undefined || slug !== undefined) {
      res
        .status(400)
        .json({ error: "Không được phép cập nhật status hoặc slug" });
      return;
    }
    const project = await updateProjectContent(
      req.params.slug as string,
      title,
      summary,
      description,
      stack,
      year,
    );
    if (!project) {
      res.status(404).json({ error: "Không tìm thấy project" });
      return;
    }
    res.status(200).json({
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      description: project.description,
      stack: project.stack,
      year: project.year,
    });
  },
);

adminRouter.delete(
  "/projects/:slug",
  requireUser,
  requireAdmin,
  async (req, res) => {
    const isTest =
      req.get("X-Test-Rollback") === "1" &&
      process.env.NODE_ENV !== "production";

    const project = await deleteProject(
      req.params.slug as string,
      req.session.userId as string,
      isTest,
    );
    if (!project) {
      res.status(404).json({ error: "Không tìm thấy project" });
      return;
    }
    res.status(204).end();
    return;
  },
);

adminRouter.post(
  "/projects/:slug/move",
  requireUser,
  requireAdmin,
  async (req, res) => {
    const result = directionSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const slug = req.params.slug as string;
    const projects = await getAdminProjects(0, 50);
    if (!projects || projects.length === 0) {
      res.status(404).json({ error: "Không tìm thấy project" });
      return;
    }
    const currentIndex = projects.findIndex((p) => p.slug === slug);
    if (currentIndex === -1) {
      res.status(404).json({ error: "Không tìm thấy project" });
      return;
    }
    if (currentIndex === 0) {
      res.status(200).send();
      return;
    }
    const currentProject = projects[currentIndex];
    const previousProject =
      projects[currentIndex - 1 < 0 ? 0 : currentIndex - 1];
    const { success } = await updateProjectSortOrder(
      currentProject.id as number,
      previousProject.sort_order as number,
      previousProject.id as number,
      currentProject.sort_order as number,
    );
    if (!success) {
      res.status(404).json({ error: "Không thể cập nhật sort_order" });
      return;
    }
    res.status(200).send();
  },
);
