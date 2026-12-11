"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
    'button, a, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"], input[type="button"], input[type="submit"], input[type="reset"], select, summary';

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const ACTIVE_HTML_CLASS = "luminous-cursor-active";

function isInteractiveElement(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    const interactive = target.closest(INTERACTIVE_SELECTOR);
    if (!interactive) return false;
    return !interactive.matches(":disabled, [aria-disabled='true'], .disabled");
}

export default function LuminousCursor() {
    const cursorRef = useRef<HTMLDivElement>(null);
    const refreshHoverRef = useRef<(() => void) | null>(null);
    const pathname = usePathname();

    useEffect(() => {
        const cursorEl = cursorRef.current;
        console.log("LuminousCursor mounted", cursorEl);
        if (!cursorEl) return;

        const mediaQuery = window.matchMedia(FINE_POINTER_QUERY);
        let rafId: number | null = null;
        let hoverRafId: number | null = null;
        let lastX = 0;
        let lastY = 0;
        let isHovering = false;
        let isVisible = false;

        const setHoverState = (hovering: boolean) => {
            if (hovering === isHovering) return;
            isHovering = hovering;
            cursorEl.dataset.hover = hovering ? "true" : "false";
        };

        const cancelPendingFrames = () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            if (hoverRafId !== null) {
                cancelAnimationFrame(hoverRafId);
                hoverRafId = null;
            }
        };

        const hideCursor = () => {
            cancelPendingFrames();
            if (!isVisible && !isHovering) return;
            isVisible = false;
            setHoverState(false);
            cursorEl.dataset.visible = "false";
            document.documentElement.classList.remove(ACTIVE_HTML_CLASS);
        };

        const flushPosition = () => {
            rafId = null;
            cursorEl.style.transform = `translate3d(${lastX}px, ${lastY}px, 0)`;
        };

        const refreshHoverAtLastPosition = () => {
            hoverRafId = null;
            if (!isVisible) return;
            const elementUnderCursor = document.elementFromPoint(lastX, lastY);
            setHoverState(isInteractiveElement(elementUnderCursor));
        };

        const scheduleHoverRefresh = () => {
            if (!isVisible || hoverRafId !== null) return;
            hoverRafId = requestAnimationFrame(refreshHoverAtLastPosition);
        };

        refreshHoverRef.current = scheduleHoverRefresh;

        const onPointerMove = (e: PointerEvent) => {
            if (e.pointerType === "touch" || !mediaQuery.matches) {
                hideCursor();
                return;
            }

            lastX = e.clientX;
            lastY = e.clientY;

            if (!isVisible) {
                isVisible = true;
                cursorEl.style.transform = `translate3d(${lastX}px, ${lastY}px, 0)`;
                cursorEl.dataset.visible = "true";
                document.documentElement.classList.add(ACTIVE_HTML_CLASS);
            } else if (rafId === null) {
                rafId = requestAnimationFrame(flushPosition);
            }

            setHoverState(isInteractiveElement(e.target));
        };

        const onPointerDown = (e: PointerEvent) => {
            if (e.pointerType === "touch") {
                hideCursor();
            }
        };

        const onVisibilityChange = () => {
            if (document.hidden) {
                hideCursor();
            }
        };

        const onMediaChange = (e: MediaQueryListEvent) => {
            if (!e.matches) {
                hideCursor();
            }
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("click", scheduleHoverRefresh, {
            passive: true,
            capture: true,
        });
        window.addEventListener("scroll", scheduleHoverRefresh, {
            passive: true,
            capture: true,
        });
        window.addEventListener("blur", hideCursor);
        document.addEventListener("visibilitychange", onVisibilityChange);
        document.documentElement.addEventListener("mouseleave", hideCursor);
        mediaQuery.addEventListener("change", onMediaChange);

        return () => {
            refreshHoverRef.current = null;
            cancelPendingFrames();
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("click", scheduleHoverRefresh, true);
            window.removeEventListener("scroll", scheduleHoverRefresh, true);
            window.removeEventListener("blur", hideCursor);
            document.removeEventListener("visibilitychange", onVisibilityChange);
            document.documentElement.removeEventListener("mouseleave", hideCursor);
            mediaQuery.removeEventListener("change", onMediaChange);
            document.documentElement.classList.remove(ACTIVE_HTML_CLASS);
        };
    }, []);

    useEffect(() => {
        refreshHoverRef.current?.();
    }, [pathname]);

    return (
        <div
            ref={cursorRef}
            className="luminous-cursor"
            data-visible="false"
            data-hover="false"
            aria-hidden="true"
        >
            <span className="luminous-cursor-dot" />
        </div>
    );
}
