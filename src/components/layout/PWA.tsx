'use client';

import { useEffect } from 'react';

/**
 * Registra el service worker.
 *
 * Importante: no se recarga la página cuando hay una versión nueva. Antes se
 * hacía `window.location.reload()` al activarse el worker, y como `sw.js` se
 * autoactivaba (`skipWaiting`), **cada visita cargaba el sitio dos veces**.
 * Ahora el worker nuevo queda en espera y toma el control en la siguiente
 * navegación completa, cuando la pestaña ya no depende del HTML anterior.
 *
 * En móvil una PWA rara vez "cierra" la pestaña, así que el worker en espera
 * podía quedarse semanas sin activarse. Al backgroundgear la app se le envía
 * SKIP_WAITING: la próxima apertura usa la versión nueva sin recargar dos veces.
 */
export default function PWA() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV === 'development') return;

    let registration: ServiceWorkerRegistration | null = null;

    const activateWaiting = () => {
      if (document.visibilityState === 'hidden' && registration?.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    };
    document.addEventListener('visibilitychange', activateWaiting);

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', {
          updateViaCache: 'none',
        });
        registration = reg;
        // Busca actualizaciones sin forzar la activación mientras la app está
        // en primer plano (evita mezclar HTML viejo con chunks nuevos).
        reg.update().catch(() => {});
        activateWaiting();
      } catch {
        // sin SW no afecta al uso normal
      }
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register);
    }

    return () => {
      document.removeEventListener('visibilitychange', activateWaiting);
      window.removeEventListener('load', register);
    };
  }, []);

  return null;
}
