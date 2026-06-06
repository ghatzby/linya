import Image from "next/image";
import { getUserInitials } from "@/lib/linya/helpers";
import { cn } from "@/lib/utils";
import type { User } from "@/types/linya";

interface UserAvatarProps {
  user: User;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

export function UserAvatar({ user, size = "md", className }: UserAvatarProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-amber-100 to-rose-100 ring-2 ring-white",
        sizeMap[size],
        className
      )}
    >
      <Image
        src={user.avatarUrl}
        alt={user.name}
        fill
        className="object-cover"
        unoptimized
      />
      <span className="sr-only">{getUserInitials(user)}</span>
    </div>
  );
}
