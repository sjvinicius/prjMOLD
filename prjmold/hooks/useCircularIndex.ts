import { useCallback, useState } from "react";

export function useCircularIndex<T>(items: T[] = []) {
    const [index, setIndex] = useState(0);

    const previous = useCallback(() => {
        if (!items || items.length === 0) return;
        setIndex((prev) => (prev - 1 + items.length) % items.length);
    }, [items]);

    const next = useCallback(() => {
        if (!items || items.length === 0) return;
        setIndex((prev) => (prev + 1) % items.length);
    }, [items]);

    const current =
        items && items.length > 0 && index >= 0 && index < items.length
            ? items[index]
            : null;

    return {
        index,
        current,
        previous,
        next,
        setIndex,
    };
}