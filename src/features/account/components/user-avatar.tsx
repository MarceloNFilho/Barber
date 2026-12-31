import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface UserAvatarProps {
  user: { name?: string | null; image?: string | null }
  className?: string
  fallbackClassName?: string
}

export function UserAvatar({
  user,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user.image ?? ""} alt="" />
      <AvatarFallback className={fallbackClassName}>
        {user.name?.[0]}
      </AvatarFallback>
    </Avatar>
  )
}
