import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type User } from '@/types';
import { useNavigate } from 'react-router-dom';
import { LogOut, Settings } from 'lucide-react';
import { memo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

interface UserMenuContentProps {
    user: User;
}

export const UserMenuContent = memo(function UserMenuContent({ user }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleSettingsClick = useCallback(() => {
        cleanup();
        navigate('/settings/profile');
    }, [cleanup, navigate]);

    const handleLogoutClick = useCallback(async () => {
        cleanup();
        await logout();
        navigate('/login');
    }, [cleanup, logout, navigate]);

    return (
        <div className="min-w-[220px] py-1">
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-3 py-2 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuGroup>
                <DropdownMenuItem 
                    className="cursor-pointer px-3 py-2 focus:bg-accent"
                    onClick={handleSettingsClick}
                >
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuItem 
                className="cursor-pointer px-3 py-2 text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950"
                onClick={handleLogoutClick}
            >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
            </DropdownMenuItem>
        </div>
    );
});
