import { pool } from "./db.js";

export type Project = {
  id?: number;
  sort_order?: number;
  status: "draft" | "published";
  slug: string;
  title: string;
  summary: string;
  description: string;
  stack: string[];
  year: number;
};

export async function listProjects(
  offset: number,
  limit: number,
): Promise<Project[]> {
  const result = await pool.query<Project>(
    `SELECT id, sort_order, slug, title, summary, description, stack, year
     FROM projects
     WHERE status = 'published'
     ORDER BY sort_order , id 
     LIMIT $1 OFFSET $2`,
    [limit, offset],
  );
  return result.rows;
}

export async function getProjectsCount(): Promise<number> {
  const result = await pool.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM projects WHERE status = 'published'`,
  );
  return result.rows[0].total;
}

export async function findProjectBySlug(
  slug: string,
): Promise<Project | undefined> {
  const result = await pool.query<Project>(
    `SELECT sort_order, slug, title, summary, description, stack, year
     FROM projects
     WHERE slug = $1 AND status = 'published'`,
    [slug],
  );
  return result.rows[0];
}

export async function updateProject(
  slug: string,
  status: "draft" | "published",
): Promise<Project | undefined> {
  const result = await pool.query<Project>(
    `UPDATE projects
    SET status = $2
    WHERE slug = $1
    RETURNING slug, status`,
    [slug, status],
  );
  if (!result.rows[0]) {
    return undefined;
  }
  return result.rows[0];
}
export async function updateProjectContent(
  slug: string,
  title: string,
  summary: string,
  description: string,
  stack: string[],
  year: number,
): Promise<Project | undefined> {
  const result = await pool.query<Project>(
    `UPDATE projects
    SET title = $2,
    summary = $3,
    description = $4,
    stack = $5,
    year = $6
    WHERE slug = $1
    RETURNING slug, title, summary, description, stack, year`,
    [slug, title, summary, description, stack, year],
  );
  if (!result.rows[0]) {
    return undefined;
  }
  return result.rows[0];
}

export const createProject = async (
  project: Project,
): Promise<{
  success: boolean;
  data: Project | undefined;
  statusCode: number;
  message: string;
}> => {
  const { slug, title, summary, description, stack, year, status } = project;
  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query<Project>(
        `
        INSERT INTO projects (slug, title, summary, description, stack, year, status, sort_order)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 0)
        RETURNING id;
      `,
        [slug, title, summary, description, stack, year, status],
      );
      if (!result.rows[0]) {
        return {
          success: false,
          data: undefined,
          statusCode: 500,
          message: "Lỗi khi thêm dự án",
        };
      }
      const result2 = await client.query<Project>(
        `
        UPDATE projects SET sort_order = id WHERE id = $1
        RETURNING slug, title, status, sort_order;
        `,
        [result.rows[0].id],
      );
      await client.query("COMMIT");
      if (!result2.rows[0]) {
        return {
          success: false,
          data: undefined,
          statusCode: 500,
          message: "Lỗi khi thêm dự án",
        };
      }
      return {
        success: true,
        data: result.rows[0] as Project,
        statusCode: 201,
        message: "Dự án đã được thêm thành công",
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return {
        success: false,
        data: undefined,
        statusCode: 409,
        message: "Slug đã tồn tại",
      };
    }
    return {
      success: false,
      data: undefined,
      statusCode: 500,
      message: "Lỗi khi thêm dự án",
    };
  }
};

export async function deleteProject(
  slug: string,
  actorUserId: string,
  isTest: boolean,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ slug: string; id: number }>(
      `
      DELETE FROM projects
      WHERE slug = $1
      RETURNING slug, id
      `,
      [slug],
    );
    if (!result.rows[0]) {
      await client.query("ROLLBACK");
      return undefined;
    }

    const insertResult = await client.query<{ id: number }>(
      `
      INSERT INTO audit_logs (action, actor_user_id)
      VALUES ('project.delete', $1)
      RETURNING id
      `,
      [isTest ? "00000000-0000-0000-0000-000000000000" : actorUserId],
    );
    if (!insertResult.rows[0]) {
      await client.query("ROLLBACK");
      return undefined;
    }
    await client.query("COMMIT");
    return result.rows[0];
  } catch {
    await client.query("ROLLBACK");
    return undefined;
  } finally {
    client.release();
  }
}

export async function updateProjectSortOrder(
  id_A: number,
  sort_order_B: number,
  id_B: number,
  sort_order_A: number,
): Promise<{
  success: boolean;
}> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE projects SET sort_order = $2 WHERE id = $1", [
      id_A,
      sort_order_B,
    ]);
    await client.query("UPDATE projects SET sort_order = $2 WHERE id = $1", [
      id_B,
      sort_order_A,
    ]);
    await client.query("COMMIT");
    return {
      success: true,
    };
  } catch {
    await client.query("ROLLBACK");
    return {
      success: false,
    };
  } finally {
    client.release();
  }
}
