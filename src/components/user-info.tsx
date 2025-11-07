import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { useAvatarError } from '@/hooks/use-avatar-error';
import { type User } from '@/types';
import { memo, useMemo } from 'react';

interface UserInfoProps {
    user: User;
    showEmail?: boolean;
}

export const UserInfo = memo(function UserInfo({ user, showEmail = false }: UserInfoProps) {
    const getInitials = useInitials();
    const { hasValidAvatar, handleImageError } = useAvatarError();

    // Memoize the initials to prevent recalculation on every render
    const initials = useMemo(() => {
        try {
            return getInitials(user?.name || '');
        } catch (error) {
            console.error('Error generating initials:', error);
            return 'U';
        }
    }, [getInitials, user?.name]);

    // Memoize the avatar validity check
    const isValidAvatar = useMemo(() => {
        try {
            return hasValidAvatar(user?.avatar);
        } catch (error) {
            console.error('Error checking avatar validity:', error);
            return false;
        }
    }, [hasValidAvatar, user?.avatar]);

    // If user is not available, render fallback
    if (!user) {
        return (
            <>
                <Avatar className="h-8 w-8 rounded-full">
                    <AvatarFallback className="rounded-full bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                        U
                    </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">User</span>
                    {showEmail && <span className="text-muted-foreground truncate text-xs">No email</span>}
                </div>
            </>
        );
    }

    return (
        <>
            <Avatar className="h-8 w-8 rounded-full">
                {isValidAvatar && (
                    <AvatarImage 
                        src={user.avatar} 
                        alt={user.name || 'User'}
                        onError={handleImageError}
                    />
                )}
                <AvatarFallback className="rounded-full bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                    {initials}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name || 'User'}</span>
                {showEmail && (
                    <span className="text-muted-foreground truncate text-xs">
                        {user.email || 'No email'}
                    </span>
                )}
            </div>
        </>
    );
});
