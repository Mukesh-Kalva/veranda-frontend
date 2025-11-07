interface AppLogoIconProps {
    className?: string;
}

export default function AppLogoIcon({ className = "" }: AppLogoIconProps) {
    return (
       <>
        <img
        src="/Logo-light.png"
        alt="Logo"
        className={`block dark:hidden ${className}`}
      />
      <img
        src="/Logo-dark.png"
        alt="Logo (Dark)"
        className={`hidden dark:block ${className}`}
      />
       </>
    );
}


