import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { sandboxApi } from "../api/sandbox.api";
import { sandboxOpened, sandboxStatusUpdated } from "../store/sandboxSlice";

export const useProjects = ({ page = 1, limit = 9, q = "" } = {}) =>
  useQuery({
    queryKey: ["projects", { page, limit, q }],
    queryFn: () => sandboxApi.listProjects({ page, limit, q }),
    placeholderData: (prev) => prev,
  });

export const useProject = (projectId) =>
  useQuery({
    queryKey: ["project", projectId],
    queryFn: () => sandboxApi.getProject(projectId),
    enabled: Boolean(projectId),
  });

export const useSandboxStatus = (projectId, { enabled = true, refetchInterval = 8000 } = {}) =>
  useQuery({
    queryKey: ["sandbox-status", projectId],
    queryFn: () => sandboxApi.getSandboxStatus(projectId),
    enabled: Boolean(projectId) && enabled,
    refetchInterval,
  });

export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ title }) => sandboxApi.createProject(title),
    onSuccess: (project) => {
      client.invalidateQueries({ queryKey: ["projects"] });
      toast.success(`Project "${project.title}" created`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to create project");
    },
  });
}

export function useUpdateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title }) => sandboxApi.updateProject(id, title),
    onSuccess: (project) => {
      client.invalidateQueries({ queryKey: ["projects"] });
      client.invalidateQueries({ queryKey: ["project", project._id] });
      toast.success(`Renamed to "${project.title}"`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to update project");
    },
  });
}

export function useDeleteProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id) => sandboxApi.deleteProject(id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to delete project");
    },
  });
}

export function useStartSandbox() {
  const dispatch = useDispatch();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId, projectTitle }) => {
      const data = await sandboxApi.startSandbox(projectId);
      return { ...data, projectId, projectTitle };
    },
    onSuccess: (data) => {
      dispatch(sandboxOpened(data));
      client.invalidateQueries({ queryKey: ["projects"] });
      client.invalidateQueries({ queryKey: ["sandbox-status", data.projectId] });
      toast.success(data.reused ? "Connected to running pod" : "Sandbox pod booted!");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not start sandbox");
    },
  });
}

export function useStopSandbox() {
  const dispatch = useDispatch();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (projectId) => sandboxApi.stopSandbox(projectId),
    onSuccess: (_, projectId) => {
      dispatch(sandboxStatusUpdated({ running: false }));
      client.invalidateQueries({ queryKey: ["projects"] });
      client.invalidateQueries({ queryKey: ["sandbox-status", projectId] });
      toast.success("Sandbox stopped");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not stop sandbox");
    },
  });
}

export function useOpenProject() {
  const dispatch = useDispatch();
  const client = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async ({ title, projectId }) => {
      const project = projectId
        ? await sandboxApi.getProject(projectId)
        : await sandboxApi.createProject(title);
      const id = project._id;
      const started = await sandboxApi.startSandbox(id);
      return {
        ...started,
        projectId: id,
        projectTitle: project.title,
      };
    },
    onSuccess: (data) => {
      dispatch(sandboxOpened(data));
      client.invalidateQueries({ queryKey: ["projects"] });
      navigate(`/workspace/${data.projectId}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err.message || "Failed to open workspace");
    },
  });
}
