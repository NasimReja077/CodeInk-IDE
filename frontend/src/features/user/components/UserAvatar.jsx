import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";
}

export function UserAvatar({ user, className, size = "md" }) {
  const sizes = {
    sm: "size-8 text-xs",
    md: "size-10 text-sm",
    lg: "size-16 text-lg",
    xl: "size-24 text-2xl",
  };

  return (
    <Avatar className={cn(sizes[size] || sizes.md, className)}>
      {user?.avatar && (
        <AvatarImage src={user.avatar} alt={user.username || "User"} />
      )}
      <AvatarFallback className="bg-muted font-medium">
        {initials(user?.username || user?.name || user?.email)}
      </AvatarFallback>
    </Avatar>
  );
}
