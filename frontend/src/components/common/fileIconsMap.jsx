import {
  Braces,
  Cog,
  Cpu,
  Database,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderCode,
  FolderCog,
  FolderGit2,
  FolderHeart,
  FolderKanban,
  FolderKey,
  FolderOpen,
  FolderSearch,
  Globe,
  Image,
  Layers,
  Lock,
  Palette,
  Route,
  Server,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";

const FOLDER_ICONS = {
  src: { icon: FolderCode, color: "text-[#FFB83E]" },
  app: { icon: FolderKanban, color: "text-[#FA520F]" },
  components: { icon: Layers, color: "text-[#60A5FA]" },
  ui: { icon: Palette, color: "text-[#C084FC]" },
  features: { icon: FolderKanban, color: "text-[#FFB83E]" },
  pages: { icon: FolderOpen, color: "text-[#34B87A]" },
  layouts: { icon: Layers, color: "text-[#E8925A]" },
  layout: { icon: Layers, color: "text-[#E8925A]" },
  hooks: { icon: Wrench, color: "text-[#FFD06A]" },
  api: { icon: Server, color: "text-[#34B87A]" },
  services: { icon: Server, color: "text-[#34B87A]" },
  controllers: { icon: Cpu, color: "text-[#FA520F]" },
  models: { icon: Database, color: "text-[#FFB83E]" },
  store: { icon: Database, color: "text-[#C084FC]" },
  redux: { icon: Database, color: "text-[#C084FC]" },
  styles: { icon: Palette, color: "text-[#C084FC]" },
  css: { icon: Palette, color: "text-[#C084FC]" },
  scss: { icon: Palette, color: "text-[#F472B6]" },
  public: { icon: Globe, color: "text-[#34B87A]" },
  assets: { icon: Image, color: "text-[#FFB83E]" },
  images: { icon: Image, color: "text-[#FFB83E]" },
  img: { icon: Image, color: "text-[#FFB83E]" },
  lib: { icon: FolderCog, color: "text-[#E8925A]" },
  utils: { icon: Wrench, color: "text-[#E8925A]" },
  helpers: { icon: Wrench, color: "text-[#E8925A]" },
  config: { icon: FolderCog, color: "text-[#8E877E]" },
  router: { icon: Route, color: "text-[#FA520F]" },
  routes: { icon: Route, color: "text-[#FA520F]" },
  middleware: { icon: ShieldCheck, color: "text-[#34B87A]" },
  middlewares: { icon: ShieldCheck, color: "text-[#34B87A]" },
  auth: { icon: FolderKey, color: "text-[#FA520F]" },
  test: { icon: FolderSearch, color: "text-[#34B87A]" },
  tests: { icon: FolderSearch, color: "text-[#34B87A]" },
  __tests__: { icon: FolderSearch, color: "text-[#34B87A]" },
  ".git": { icon: FolderGit2, color: "text-[#F04438]" },
  k8s: { icon: Server, color: "text-[#60A5FA]" },
  docker: { icon: Server, color: "text-[#60A5FA]" },
  common: { icon: FolderHeart, color: "text-[#FFB83E]" },
};

export function FolderTypeIcon({ name, isOpen = false, className = "size-4 shrink-0" }) {
  const key = (name || "").toLowerCase();
  const mapped = FOLDER_ICONS[key];
  if (mapped) {
    const Icon = isOpen && mapped.icon === Folder ? FolderOpen : mapped.icon;
    return <Icon className={`${className} ${mapped.color}`} />;
  }
  const DefaultIcon = isOpen ? FolderOpen : Folder;
  return <DefaultIcon className={`${className} text-[#FFB83E]`} />;
}

function BadgeIcon({ label, bg, border, text }) {
  return (
    <span
      className={`inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border font-mono text-[8px] leading-none font-bold tracking-tight ${bg} ${border} ${text}`}
    >
      {label}
    </span>
  );
}

export function FileTypeIcon({ filename, className = "size-4 shrink-0" }) {
  const name = (filename || "").split("/").pop() || "";
  const lower = name.toLowerCase();

  if (lower === "package.json" || lower === "package-lock.json") {
    return (
      <BadgeIcon
        label="PKG"
        bg="bg-[#2C2212]"
        border="border-[#FFB83E]/40"
        text="text-[#FFD06A]"
      />
    );
  }
  if (lower === "dockerfile" || lower.startsWith("dockerfile.") || lower.includes("docker-compose")) {
    return (
      <BadgeIcon
        label="DOC"
        bg="bg-[#142230]"
        border="border-[#60A5FA]/40"
        text="text-[#93C5FD]"
      />
    );
  }
  if (lower.startsWith(".env")) {
    return <Lock className={`${className} text-[#FFB83E]`} />;
  }
  if (lower === ".gitignore" || lower === ".dockerignore") {
    return (
      <BadgeIcon
        label="GIT"
        bg="bg-[#2D1514]"
        border="border-[#F04438]/40"
        text="text-[#FDA29B]"
      />
    );
  }
  if (lower === "vite.config.js" || lower === "vite.config.ts" || lower.endsWith(".config.js")) {
    return <Cog className={`${className} text-[#FFB83E]`} />;
  }

  const ext = lower.includes(".") ? lower.split(".").pop() : "";

  switch (ext) {
    case "jsx":
    case "tsx":
      return (
        <BadgeIcon
          label={ext === "tsx" ? "TX" : "JX"}
          bg="bg-[#132232]"
          border="border-[#60A5FA]/45"
          text="text-[#60A5FA]"
        />
      );
    case "js":
    case "mjs":
    case "cjs":
      return (
        <BadgeIcon
          label="JS"
          bg="bg-[#2C2212]"
          border="border-[#FFB83E]/45"
          text="text-[#FFD06A]"
        />
      );
    case "ts":
      return (
        <BadgeIcon
          label="TS"
          bg="bg-[#132232]"
          border="border-[#60A5FA]/45"
          text="text-[#93C5FD]"
        />
      );
    case "html":
    case "htm":
      return (
        <BadgeIcon
          label="HT"
          bg="bg-[#2E1912]"
          border="border-[#FA520F]/50"
          text="text-[#FF7A45]"
        />
      );
    case "css":
    case "scss":
    case "sass":
    case "less":
      return <Palette className={`${className} text-[#C084FC]`} />;
    case "json":
      return <FileJson className={`${className} text-[#FFB83E]`} />;
    case "md":
    case "mdx":
    case "txt":
      return <FileText className={`${className} text-[#C4BEB5]`} />;
    case "svg":
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "webp":
    case "ico":
      return <Image className={`${className} text-[#34B87A]`} />;
    case "sh":
    case "bash":
    case "zsh":
      return <Terminal className={`${className} text-[#34B87A]`} />;
    case "yml":
    case "yaml":
      return <Braces className={`${className} text-[#E8925A]`} />;
    case "py":
      return (
        <BadgeIcon
          label="PY"
          bg="bg-[#13291F]"
          border="border-[#34B87A]/45"
          text="text-[#6EE7B7]"
        />
      );
    default:
      return <FileCode2 className={`${className} text-[#8E877E]`} />;
  }
}
