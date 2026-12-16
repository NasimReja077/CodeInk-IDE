import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { getApiErrorMessage } from "../../../lib/api-error";
import { filesApi } from "../api/files.api";
import {
  clearFileDirty,
  openFileTab,
  removeDeletedPathTabs,
  renameOpenFileTab,
} from "../../../app/ui.slice";

const useAgentAuth = () => {
  const sandboxId = useSelector((s) => s.sandbox.id);
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  return { sandboxId, agentToken };
};

export const useFileList = (sandboxId) => {
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  return useQuery({
    queryKey: ["files", sandboxId],
    queryFn: () => filesApi.listFiles(sandboxId, agentToken),
    enabled: Boolean(sandboxId),
    staleTime: 5_000,
  });
};

export const useFileContent = (sandboxId, path) => {
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  return useQuery({
    queryKey: ["files", sandboxId, path],
    queryFn: () => filesApi.readFile(sandboxId, path, agentToken),
    enabled: Boolean(sandboxId && path),
  });
};

export const useFileSearch = (sandboxId, query) => {
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  const trimmed = query?.trim() ?? "";
  return useQuery({
    queryKey: ["file-search", sandboxId, trimmed],
    queryFn: () => filesApi.searchFiles(sandboxId, trimmed, agentToken),
    enabled: Boolean(sandboxId && trimmed.length >= 2),
  });
};

export const useDevLogs = (sandboxId, { enabled = true, lines = 150 } = {}) => {
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  return useQuery({
    queryKey: ["dev-logs", sandboxId, lines],
    queryFn: () => filesApi.getDevLogs(sandboxId, lines, agentToken),
    enabled: Boolean(sandboxId) && enabled,
    refetchInterval: 4000,
  });
};

export function useSaveFile() {
  const client = useQueryClient();
  const dispatch = useDispatch();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: ({ path, content }) =>
      filesApi.updateFiles(sandboxId, [{ file: path, content }], agentToken),
    onSuccess: (results, { path, content }) => {
      const ok = results?.[0]?.ok !== false;
      if (!ok) {
        toast.error(results?.[0]?.message || `Could not save ${path}`);
        return;
      }
      client.setQueryData(["files", sandboxId, path], content);
      dispatch(clearFileDirty(path));
      toast.success(`Saved ${path.split("/").pop()}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to save file");
    },
  });
}

export function useCreateFile() {
  const client = useQueryClient();
  const dispatch = useDispatch();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: ({ path, content = "" }) =>
      filesApi.createFiles(sandboxId, [{ file: path, content }], agentToken),
    onSuccess: (results, { path }) => {
      const first = results?.[0];
      if (first && !first.ok) {
        toast.error(first.message || "Could not create file");
        return;
      }
      client.invalidateQueries({ queryKey: ["files", sandboxId] });
      dispatch(openFileTab(path.replace(/^\/+/, "")));
      toast.success(`Created ${path}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to create file");
    },
  });
}

export function useCopyFile() {
  const client = useQueryClient();
  const dispatch = useDispatch();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: async ({ sourcePath, targetPath }) => {
      const content = await filesApi.readFile(sandboxId, sourcePath, agentToken);
      return filesApi.createFiles(
        sandboxId,
        [{ file: targetPath, content }],
        agentToken
      );
    },
    onSuccess: (results, { targetPath }) => {
      const first = results?.[0];
      if (first && !first.ok) {
        toast.error(first.message || "Could not copy file");
        return;
      }
      client.invalidateQueries({ queryKey: ["files", sandboxId] });
      dispatch(openFileTab(targetPath.replace(/^\/+/, "")));
      toast.success(`Copied to ${targetPath}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to copy file");
    },
  });
}

export function useCreateFolder() {
  const client = useQueryClient();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: (path) => filesApi.createFolder(sandboxId, path, agentToken),
    onSuccess: (_, path) => {
      client.invalidateQueries({ queryKey: ["files", sandboxId] });
      toast.success(`Created folder ${path}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to create folder");
    },
  });
}

export function useRenamePath() {
  const client = useQueryClient();
  const dispatch = useDispatch();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: ({ from, to }) =>
      filesApi.renameFile(sandboxId, { from, to }, agentToken),
    onSuccess: (_, { from, to }) => {
      client.invalidateQueries({ queryKey: ["files", sandboxId] });
      dispatch(
        renameOpenFileTab({
          from: from.replace(/^\/+/, ""),
          to: to.replace(/^\/+/, ""),
        })
      );
      toast.success(`Renamed to ${to}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to rename");
    },
  });
}

export function useDeletePath() {
  const client = useQueryClient();
  const dispatch = useDispatch();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: (path) => filesApi.deleteFile(sandboxId, path, agentToken),
    onSuccess: (_, path) => {
      client.invalidateQueries({ queryKey: ["files", sandboxId] });
      dispatch(removeDeletedPathTabs(path.replace(/^\/+/, "")));
      toast.success(`Deleted ${path}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to delete");
    },
  });
}

export function useInstallPackages() {
  const client = useQueryClient();
  const { sandboxId, agentToken } = useAgentAuth();

  return useMutation({
    mutationFn: (packages) =>
      filesApi.installPackages(sandboxId, packages, agentToken),
    onSuccess: (data) => {
      client.invalidateQueries({ queryKey: ["files", sandboxId] });
      toast.success(data.message || "Packages installed");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Package install failed"));
    },
  });
}

export function useCheckProject() {
  const { sandboxId, agentToken } = useAgentAuth();
  return useMutation({
    mutationFn: (script = "build") =>
      filesApi.checkProject(sandboxId, script, agentToken),
    onSuccess: (data, script) => {
      if (data.ok) {
        toast.success(`npm run ${script} passed with 0 errors`);
      } else {
        toast.error(`npm run ${script} reported errors`);
      }
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Check failed"));
    },
  });
}

export function useDownloadZip() {
  const { sandboxId, agentToken } = useAgentAuth();
  const projectTitle = useSelector((s) => s.sandbox.projectTitle);

  return useMutation({
    mutationFn: () =>
      filesApi.downloadProjectZip(sandboxId, projectTitle, agentToken),
    onSuccess: () => toast.success("Project ZIP downloaded"),
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to download ZIP");
    },
  });
}
