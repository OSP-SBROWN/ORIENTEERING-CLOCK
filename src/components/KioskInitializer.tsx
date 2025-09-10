"use client";
import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Adds / removes kiosk class on <body> if ?kiosk=1 present or localStorage.kioskMode === "1".
 * Provides a simple API to persist kiosk mode between reloads.
 */
function KioskLogic() {
  const params = useSearchParams();
  const pathname = usePathname();
  useEffect(() => {
    const fromQuery = params.get("kiosk") === "1";
    const stored = typeof window !== 'undefined' && localStorage.getItem('kioskMode') === '1';
    const enable = fromQuery || stored;
    const body = document.body;
    if (enable) body.classList.add('kiosk'); else body.classList.remove('kiosk');
    if (fromQuery && !stored) localStorage.setItem('kioskMode', '1');
    if (!fromQuery && stored && !enable) localStorage.removeItem('kioskMode');

    // Show a brief hint overlay when entering kiosk (first 4s) if none present
    if (enable && !document.getElementById('kiosk-hint')) {
      const hint = document.createElement('div');
      hint.id = 'kiosk-hint';
      hint.textContent = 'Press Esc to exit kiosk • Shift+K to toggle display mode';
      hint.style.position = 'fixed';
      hint.style.bottom = '12px';
      hint.style.left = '50%';
      hint.style.transform = 'translateX(-50%)';
      hint.style.padding = '6px 14px';
      hint.style.fontSize = '12px';
      hint.style.fontFamily = 'system-ui, sans-serif';
      hint.style.background = 'rgba(0,0,0,0.55)';
      hint.style.color = 'white';
      hint.style.borderRadius = '999px';
      hint.style.letterSpacing = '.05em';
      hint.style.zIndex = '9999';
      hint.style.pointerEvents = 'none';
      hint.style.opacity = '0';
      hint.style.transition = 'opacity .4s ease';
      document.body.appendChild(hint);
      requestAnimationFrame(() => { hint.style.opacity = '1'; });
      setTimeout(() => { hint.style.opacity = '0'; setTimeout(()=>hint.remove(), 600); }, 4000);
    }
  }, [params, pathname]);

  // Keyboard escape & toggle
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.body.classList.contains('kiosk')) {
          document.body.classList.remove('kiosk');
          localStorage.removeItem('kioskMode');
        }
      } else if ((e.key === 'K' || e.key === 'k') && e.shiftKey) {
        const enable = !document.body.classList.contains('kiosk');
        document.body.classList.toggle('kiosk', enable);
        if (enable) localStorage.setItem('kioskMode','1'); else localStorage.removeItem('kioskMode');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  return null;
}

export function KioskInitializer() {
  return (
    <Suspense fallback={null}>
      <KioskLogic />
    </Suspense>
  );
}