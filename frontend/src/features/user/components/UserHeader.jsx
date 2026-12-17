import { UserAvatar } from "./UserAvatar";

export function UserHeader({ user, subtitle }) {
  return (
    <div className="flex items-center gap-4">
      <UserAvatar user={user} size="lg" />
      <div className="min-w-0">
        <h1 className="truncate text-xl font-semibold tracking-tight">
          {user?.username || "Account"}
        </h1>
        {subtitle && (
          <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
        )}
        {user?.email && (
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        )}
      </div>
    </div>
  );
}
