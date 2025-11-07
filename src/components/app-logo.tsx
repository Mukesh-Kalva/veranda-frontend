import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-12 items-center justify-center rounded-md">
                <AppLogoIcon className="size-8 fill-current text-white dark:text-black" />
            </div>
            <div className="ml-2 flex flex-1 text-left text-sm">
            <span className="text-2xl mb-0.5 truncate font-semibold text-black dark:text-white">Buildr</span>
            <span className="text-2xl mb-0.5 truncate font-semibold text-blue-500">Mate</span>
            </div>
        </>
    );
}


