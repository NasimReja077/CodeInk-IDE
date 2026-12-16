import api from "../../../lib/axios.instance.js";

const agent = (sandboxId) => `/sandbox/agent/${encodeURIComponent(sandboxId)}`;

const authHeaders = (agentToken) =>
  agentToken ? { Authorization: `Bearer ${agentToken}` } : undefined;

export const filesApi = {
  listFiles: async (sandboxId, agentToken) => {
    const { data } = await api.get(`${agent(sandboxId)}/list-files`, {
      headers: authHeaders(agentToken),
    });
    return {
      files: data.files ?? [],
      folders: data.folders ?? [],
    };
  },

  readFile: async (sandboxId, path, agentToken) => {
    const { data } = await api.get(`${agent(sandboxId)}/read-files`, {
      params: { files: path },
      headers: authHeaders(agentToken),
    });
    const entry = data.files?.[0];
    if (!entry) return "";
    return Object.values(entry)[0] ?? "";
  },

  updateFiles: async (sandboxId, updates, agentToken) => {
    const { data } = await api.patch(
      `${agent(sandboxId)}/update-files`,
      { updates },
      { headers: authHeaders(agentToken) }
    );
    return data.results ?? [];
  },

  createFiles: async (sandboxId, files, agentToken) => {
    const { data } = await api.post(
      `${agent(sandboxId)}/create-files`,
      { files },
      { headers: authHeaders(agentToken) }
    );
    return data.results ?? [];
  },

  editFile: async (sandboxId, { file, old_string, new_string }, agentToken) => {
    const { data } = await api.post(
      `${agent(sandboxId)}/edit-file`,
      { file, old_string, new_string },
      { headers: authHeaders(agentToken) }
    );
    return data;
  },

  createFolder: async (sandboxId, path, agentToken) => {
    const { data } = await api.post(
      `${agent(sandboxId)}/folders`,
      { path },
      { headers: authHeaders(agentToken) }
    );
    return data;
  },

  deleteFile: async (sandboxId, file, agentToken) => {
    const { data } = await api.delete(`${agent(sandboxId)}/files`, {
      data: { file },
      headers: authHeaders(agentToken),
    });
    return data;
  },

  renameFile: async (sandboxId, { from, to }, agentToken) => {
    const { data } = await api.post(
      `${agent(sandboxId)}/rename`,
      { from, to },
      { headers: authHeaders(agentToken) }
    );
    return data;
  },

  searchFiles: async (sandboxId, q, agentToken) => {
    const { data } = await api.get(`${agent(sandboxId)}/search`, {
      params: { q },
      headers: authHeaders(agentToken),
    });
    return data.matches ?? [];
  },

  getDevLogs: async (sandboxId, lines = 120, agentToken) => {
    const { data } = await api.get(`${agent(sandboxId)}/dev-logs`, {
      params: { lines },
      headers: authHeaders(agentToken),
    });
    return data;
  },

  installPackages: async (sandboxId, packages, agentToken) => {
    const { data } = await api.post(
      `${agent(sandboxId)}/install`,
      { packages },
      { headers: authHeaders(agentToken), timeout: 185000 }
    );
    return data;
  },

  checkProject: async (sandboxId, script = "build", agentToken) => {
    const { data } = await api.post(
      `${agent(sandboxId)}/check`,
      { script },
      { headers: authHeaders(agentToken), timeout: 155000 }
    );
    return data;
  },

  downloadProjectZip: async (sandboxId, projectTitle, agentToken) => {
    const res = await api.get(`${agent(sandboxId)}/download`, {
      responseType: "blob",
      headers: authHeaders(agentToken),
      timeout: 60000,
    });
    const blob = new Blob([res.data], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName =
      (projectTitle || "codeink-project")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-|-$/g, "") || "project";
    link.href = url;
    link.download = `${safeName}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  terminalPath: (sandboxId) => `/api${agent(sandboxId)}/socket.io`,
};
