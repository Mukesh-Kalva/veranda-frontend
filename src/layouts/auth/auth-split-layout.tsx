import AppLogoIcon from '@/components/app-logo-icon';
import { type SharedData } from '@/types';
import { Link } from 'react-router-dom';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    // Default quote for the layout
    const quote = {
        message: "Building the future, one project at a time.",
        author: "Veranda Pro Team"
    };

    return (
        <div className="relative flex min-h-dvh flex-col items-center justify-between px-8 py-8 sm:px-0">
            {/* App Name at Top */}
            <div className="flex justify-center pt-4">
                <Link to="/" className="flex items-center">
                    <div className="flex aspect-square size-10 items-center justify-center rounded-md mr-3">
                        <AppLogoIcon className="size-8 fill-current text-black dark:text-white" />
                    </div>
                    <div className="flex text-left">
                        <span className="text-2xl font-semibold text-black dark:text-white">Buildr</span>
                        <span className="text-2xl font-semibold text-blue-500">Mate</span>
                    </div>
                </Link>
            </div>

            {/* Main Content in Center */}
            <div className="flex-1 flex items-center justify-center w-full">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4">
                            <div className="space-y-2 text-center">
                                <h1 className="text-xl font-medium">{title}</h1>
                                <p className="text-muted-foreground text-center text-sm text-balance">{description}</p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </div>

            {/* Quote at Bottom */}
            {quote && (
                <div className="flex justify-center px-4 pb-4">
                    <div className="max-w-md text-center">
                        <blockquote className="space-y-2">
                            <p className="text-sm sm:text-base">&ldquo;{quote.message}&rdquo;</p>
                            <footer className="text-xs sm:text-sm text-muted-foreground">{quote.author}</footer>
                        </blockquote>
                    </div>
                </div>
            )}
        </div>
    );
}
