"use client";

import { apiFetch } from "@/lib/api";
import { Project } from "@/lib/projects";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import CreateProject from "./create-project";
import { TextField } from "@/components/text-field";

const EditProject = ({
  project,
  onSubmit,
  onClose,
  saved,
  error,
}: {
  project: Project | null;
  onSubmit: (project: Project) => void;
  onClose: () => void;
  saved: boolean;
  error: string | null;
}) => {
  const [title, setTitle] = useState(project?.title || "");
  const [summary, setSummary] = useState(project?.summary || "");
  const [description, setDescription] = useState(project?.description || "");
  const [stack, setStack] = useState(project?.stack || []);
  const [year, setYear] = useState(project?.year || new Date().getFullYear());
  if (!project) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit({ ...project, title, summary, description, stack, year });
  };
  const handleStackChange = (value: string) => {
    const newStack = value
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
    setStack(newStack);
  };
  return (
    <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-4 rounded-md w-full max-w-md mx-auto text-black">
        <div className="flex flex-row justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Sửa dự án {project.slug}</h2>
          <button
            onClick={onClose}
            className="bg-red-500 text-white p-2 rounded-md"
          >
            Đóng
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <TextField
            id="title"
            label="Title"
            type="text"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 rounded-md border border-gray-300"
          />
          <TextField
            label="Summary"
            type="text"
            id="summary"
            name="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full p-2 rounded-md border border-gray-300"
          />
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 rounded-md border border-gray-300"
          />
          <TextField
            type="text"
            label="Stack"
            id="stack"
            name="stack"
            value={stack.join(",")}
            onChange={(e) => handleStackChange(e.target.value)}
            className="w-full p-2 rounded-md border border-gray-300"
          />
          <TextField
            type="number"
            label="Year"
            name="year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full p-2 rounded-md border border-gray-300"
          />
          <button
            type="submit"
            className="bg-blue-500 text-white p-2 rounded-md"
          >
            {saved ? "Đã lưu" : "Lưu"}
          </button>
          {saved && <p className="text-green-500">Dự án đã được lưu</p>}
          {error && <p className="text-red-500">{error}</p>}
        </form>
      </div>
    </div>
  );
};

const DeleteProject = ({
  project,
  onClose,
  onDelete,
  deleted,
  error,
}: {
  project: Project | null;
  onClose: () => void;
  onDelete: (slug: string) => void;
  deleted: boolean;
  error: string | null;
}) => {
  if (!project) return null;
  return (
    <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-4 rounded-md w-full max-w-md mx-auto text-black">
        <h2 className="text-2xl font-bold">
          Dự án biến khỏi trang public. Dòng page_views của path cũ vẫn còn
          trong database. {project.slug}
        </h2>
        {deleted && <p className="text-green-500">Dự án đã được xóa</p>}
        {error && <p className="text-red-500">{error}</p>}
        <button
          onClick={onClose}
          className="bg-red-500 text-white p-2 rounded-md"
        >
          Hủy
        </button>
        <button
          onClick={() => onDelete(project.slug)}
          className="bg-blue-500 text-white p-2 rounded-md"
        >
          Xác nhận xóa
        </button>
      </div>
    </div>
  );
};
const ProjectsPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<"user" | "admin" | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [saved, setSaved] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const router = useRouter();

  const handlePublish = async (slug: string, status: "draft" | "published") => {
    const response = await apiFetch(`/admin/projects/${slug}`, {
      method: "PATCH",
      body: JSON.stringify({
        status: status,
      }),
    });

    if (!response.ok) {
      setError(response.statusText);
    } else {
      const project = await response.json();
      const newProjects = projects.map((p) => {
        if (p.slug === slug) {
          return project;
        }
        return p;
      });
      setProjects(newProjects);
      fetchMe();
    }
  };
  const fetchMe = useCallback(async () => {
    const response = await apiFetch("/admin/projects");
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    if (response.status === 403) {
      setError("Không đủ quyền");
      return;
    }
    if (!response.ok) {
      router.replace("/login");
      return;
    }
    const data = await response.json();
    setProjects(data.projects);
    setRole("admin");
  }, [router]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const handleSubmitEdit = async (project: Project) => {
    const { slug, title, summary, description, stack, year } = project;
    try {
      const response = await apiFetch(`/admin/projects/${slug}`, {
        method: "PUT",
        body: JSON.stringify({ title, summary, description, stack, year }),
      });
      if (!response.ok) {
        setError(response.statusText);
        return;
      } else {
        setSaved(true);
        const newProjects = projects.map((p) => {
          if (p.slug === slug) {
            return project;
          }
          return p;
        });
        setProjects(newProjects);
        fetchMe();
        setShowEditModal(false);
        setSelectedProject(null);
      }
    } catch {
      setError("Lỗi khi sửa dự án");
    }
  };
  const handleShowEditModal = (project: Project) => {
    setSelectedProject(project);
    setShowEditModal(true);
    setSaved(false);
    setError(null);
  };
  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setSelectedProject(null);
    setSaved(false);
    setError(null);
  };
  const openDeleteModal = (slug: string) => {
    setSelectedProject(projects.find((p) => p.slug === slug) || null);
    setShowDeleteModal(true);
    setDeleted(false);
    setError(null);
  };

  const handleDeleteProject = async (slug: string) => {
    const response = await apiFetch(`/admin/projects/${slug}`, {
      method: "DELETE",
    });

    if (response.status === 404) {
      setError("Không tìm thấy dự án");
      setShowDeleteModal(false);
      setSelectedProject(null);
      return;
    }
    if (!response.ok) {
      setError(response.statusText);
      setShowDeleteModal(false);
      setSelectedProject(null);
      return;
    }
    if (response.status === 204) {
      const newProjects = projects.filter((p) => p.slug !== slug);
      setProjects(newProjects);
      setDeleted(true);
      setError(null);
      fetchMe();
      setShowDeleteModal(false);
      setSelectedProject(null);
    }
  };
  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedProject(null);
    setDeleted(false);
    setError(null);
  };
  const handleMoveProject = async (slug: string) => {
    const response = await apiFetch(`/admin/projects/${slug}/move`, {
      method: "POST",
      body: JSON.stringify({
        direction: "up",
      }),
    });
    if (!response.ok) {
      setError(response.statusText);
    }
    if (response.status === 200) {
      fetchMe();
    }
  };
  return (
    <div className="w-full max-w-full flex flex-col gap-2 flex-wrap">
      {role === "admin" && <CreateProject fetchMe={fetchMe} />}
      {projects.map((project: Project) => (
        <div
          key={project.slug}
          className="flex flex-row gap-2 max-w-md w-full mx-auto justify-between items-center max-h-12 border-b border-gray-200 flex-wrap h-auto"
        >
          <h2 className="text-2xl font-bold">{project.title}</h2>
          <p className="text-sm text-gray-500">{project.slug}</p>
          <p className="text-sm text-gray-500">{project.status}</p>
          <button onClick={() => handleShowEditModal(project)}>Sửa</button>
          <button onClick={() => handleMoveProject(project.slug)}>Lên</button>
          <button
            onClick={() =>
              handlePublish(
                project.slug,
                project.status === "draft" ? "published" : "draft",
              )
            }
          >
            {project.status === "draft" ? "Xuất bản" : "Ẩn"}
          </button>
          <button onClick={() => openDeleteModal(project.slug)}>Xóa</button>
        </div>
      ))}
      {error && <p className="text-red-500">{error}</p>}
      {showEditModal && (
        <EditProject
          project={selectedProject}
          onSubmit={handleSubmitEdit}
          onClose={handleCloseEditModal}
          saved={saved}
          error={error}
        />
      )}
      {showDeleteModal && (
        <DeleteProject
          project={selectedProject}
          onClose={handleCloseDeleteModal}
          onDelete={() => handleDeleteProject(selectedProject?.slug || "")}
          deleted={deleted}
          error={error}
        />
      )}
    </div>
  );
};

export default ProjectsPage;
