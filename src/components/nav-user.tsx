import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/context/AuthContext';
import { ChevronsUpDown } from 'lucide-react';
import { memo, useMemo } from 'react';

export const NavUser = memo(function NavUser() {
    const { user } = useAuth();
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    // Memoize the side calculation to prevent infinite re-renders
    const dropdownSide = useMemo(() => {
        if (isMobile) return 'top';
        return state === 'collapsed' ? 'right' : 'top';
    }, [isMobile, state]);

    const dropdownAlign = useMemo(() => {
        if (isMobile) return 'center';
        return state === 'collapsed' ? 'start' : 'end';
    }, [isMobile, state]);

    // If user is not available, render a simple fallback
    if (!user) {
        return (
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton size="lg" className="text-sidebar-accent-foreground">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-700" />
                            <span className="truncate font-medium">User</span>
                        </div>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        );
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem className="relative">
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent group w-full justify-start"
                        >
                            <UserInfo user={user} />
                            <ChevronsUpDown className="ml-auto size-4 shrink-0" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="min-w-56 rounded-lg user-dropdown-menu"
                        align={dropdownAlign}
                        side={dropdownSide}
                        sideOffset={4}
                        alignOffset={-8}
                        avoidCollisions={true}
                    >
                        <UserMenuContent user={user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
});
