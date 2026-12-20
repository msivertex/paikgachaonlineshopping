import { useEffect } from 'react';

let activeScrollLockCount = 0;
let savedBodyOverflow: string | null = null;
let savedHtmlOverflow: string | null = null;

/**
 * Reference-counted body scroll lock for modals and drawers.
 * Safely supports nested popups (e.g., Profile -> Order Detail -> Invoice)
 * so closing an inner popup never unlocks background scroll prematurely,
 * and closing the last popup always restores the original scroll behavior.
 */
export function useBodyScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked || typeof document === 'undefined') return;

    if (activeScrollLockCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
      savedHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    activeScrollLockCount += 1;

    return () => {
      activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
      if (activeScrollLockCount === 0) {
        document.body.style.overflow = savedBodyOverflow ?? '';
        document.documentElement.style.overflow = savedHtmlOverflow ?? '';
        savedBodyOverflow = null;
        savedHtmlOverflow = null;
      }
    };
  }, [isLocked]);
}
