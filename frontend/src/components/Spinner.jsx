import { LoaderCircle } from "lucide-react";

export default function Spinner({ size = 18 }) {
    return <LoaderCircle size={size} className="animate-spin text-accent" aria-label="Loading" />;
}
