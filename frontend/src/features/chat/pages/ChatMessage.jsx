import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, LoaderCircle, X } from "lucide-react";
import clsx from "clsx";

const ICONS = {
    running: <LoaderCircle size={12} className="animate-spin text-warning" />,
    ok: <Check size={12} className="text-success" />,
    failed: <X size={12} className="text-danger" />,
};

export default function ChatMessage({ message }) {
    const mine = message.role === "user";
    return (
        <li className={clsx("rounded-lg border border-line p-3 text-sm", mine ? "ml-8 bg-panel" : "mr-2")}>
            {message.steps.length > 0 && (
                <ul className="mb-2 space-y-1 font-mono text-xs text-muted">
                    {message.steps.map((step) => (
                        <li key={step.id} className="flex items-center gap-2">
                            {ICONS[step.state]}
                            <span className="break-all">{step.name} {step.input?.file}</span>
                        </li>
                    ))}
                </ul>
            )}
            <div className="markdown break-words">
                <Markdown remarkPlugins={[remarkGfm]}>{message.text}</Markdown>
            </div>
            {message.error && <p className="text-danger">{message.error}</p>}
        </li>
    );
}
