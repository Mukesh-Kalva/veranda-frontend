import { useCallback, useEffect, useState } from 'react';

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
    const [isMobile, setIsMobile] = useState<boolean>(() => {
        // Provide a stable initial value based on current window size
        if (typeof window !== 'undefined') {
            return window.innerWidth < MOBILE_BREAKPOINT;
        }
        return false; // Default to false for SSR
    });

    const handleResize = useCallback(() => {
        const newIsMobile = window.innerWidth < MOBILE_BREAKPOINT;
        setIsMobile(newIsMobile);
    }, []);

    useEffect(() => {
        const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

        // Set initial value
        handleResize();

        // Add event listener
        mql.addEventListener('change', handleResize);

        return () => mql.removeEventListener('change', handleResize);
    }, [handleResize]);

    return isMobile;
}
