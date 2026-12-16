/**
 * Builds a sorted hierarchical parent-child tree from flat file and folder paths.
 * Folders appear before files, both sorted case-insensitively.
 */
export function buildFileTree(files = [], folders = []) {
  const root = {
    name: "",
    path: "",
    type: "folder",
    childrenMap: new Map(),
  };

  const ensureFolder = (parts) => {
    let curr = root;
    let acc = "";
    for (const part of parts) {
      if (!part) continue;
      acc = acc ? `${acc}/${part}` : part;
      if (!curr.childrenMap.has(part)) {
        curr.childrenMap.set(part, {
          name: part,
          path: acc,
          type: "folder",
          childrenMap: new Map(),
        });
      }
      curr = curr.childrenMap.get(part);
    }
    return curr;
  };

  for (const folderPath of folders) {
    const clean = String(folderPath).replace(/^\/+|\/+$/g, "");
    if (clean) ensureFolder(clean.split("/"));
  }

  for (const filePath of files) {
    const clean = String(filePath).replace(/^\/+/, "");
    if (!clean) continue;
    const parts = clean.split("/");
    const fileName = parts.pop();
    const parent = ensureFolder(parts);
    if (!parent.childrenMap.has(fileName)) {
      parent.childrenMap.set(fileName, {
        name: fileName,
        path: clean,
        type: "file",
      });
    }
  }

  const finalize = (node) => {
    if (node.type !== "folder") return node;
    const children = Array.from(node.childrenMap.values())
      .map(finalize)
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
        return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      });
    return {
      name: node.name,
      path: node.path,
      type: "folder",
      children,
    };
  };

  return finalize(root).children;
}

export function getFileLanguage(filename = "") {
  const lower = filename.toLowerCase();
  if (lower === "dockerfile") return "dockerfile";
  const ext = lower.split(".").pop();
  const map = {
    js: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    css: "css",
    scss: "scss",
    html: "html",
    json: "json",
    md: "markdown",
    mdx: "markdown",
    py: "python",
    sh: "bash",
    yml: "yaml",
    yaml: "yaml",
    svg: "svg",
  };
  return map[ext] || "plaintext";
}
