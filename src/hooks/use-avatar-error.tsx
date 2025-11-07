import { useState, useCallback, useMemo } from 'react';

export function useAvatarError() {
    const [imageError, setImageError] = useState(false);

    const hasValidAvatar = useCallback((avatarUrl?: string) => {
        return avatarUrl && !imageError && avatarUrl.trim() !== '';
    }, [imageError]);

    const handleImageError = useCallback(() => {
        setImageError(true);
    }, []);

    const resetError = useCallback(() => {
        setImageError(false);
    }, []);

    const hookValue = useMemo(() => ({
        imageError,
        hasValidAvatar,
        handleImageError,
        resetError
    }), [imageError, hasValidAvatar, handleImageError, resetError]);

    return hookValue;
} 