import Image from "next/image";
import { cn } from "@/lib/utils";
import type { User } from "@/types/linya";

const sizes = {
  xs: "h-5 w-5",
  sm: "h-7 w-7",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

interface UserAvatarProps {
  user: User;
  size?: keyof typeof sizes;
  className?: string;
}

export function UserAvatar({ user, size = "md", className }: UserAvatarProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full bg-paper-aged ring-2 ring-paper-shadow",
        sizes[size],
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
    </div>
  );
}
