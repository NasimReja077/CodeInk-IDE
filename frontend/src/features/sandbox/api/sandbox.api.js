import api from "../../../lib/axios.instance.js";

export const sandboxApi = {
  listProjects: async ({ page = 1, limit = 9, q = "" } = {}) => {
    const params = { page, limit };
    if (q?.trim()) params.q = q.trim();
    const { data } = await api.get("/sandbox/project", { params });
    return {
      projects: data.projects ?? [],
      page: data.page ?? page,
      limit: data.limit ?? limit,
      total: data.total ?? (data.projects?.length || 0),
      hasMore: Boolean(data.hasMore),
    };
  },

  getProject: async (id) => {
    const { data } = await api.get(`/sandbox/project/${encodeURIComponent(id)}`);
    return data.project;
  },

  createProject: async (title) => {
    const { data } = await api.post("/sandbox/project", { title });
    return data.project;
  },

  updateProject: async (id, title) => {
    const { data } = await api.patch(`/sandbox/project/${encodeURIComponent(id)}`, {
      title,
    });
    return data.project;
  },

  deleteProject: async (id) => {
    const { data } = await api.delete(`/sandbox/project/${encodeURIComponent(id)}`);
    return data;
  },

  getSandboxStatus: async (id) => {
    const { data } = await api.get(
      `/sandbox/project/${encodeURIComponent(id)}/sandbox`
    );
    return data;
  },

  startSandbox: async (projectId) => {
    const { data } = await api.post("/sandbox/start", { projectId });
    return data;
  },

  stopSandbox: async (projectId) => {
    const { data } = await api.post("/sandbox/stop", { projectId });
    return data;
  },
};
