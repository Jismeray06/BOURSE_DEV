'use client';

import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';

// Même seuil que les classes `min-[1025px]` des espaces connectés : au-delà, la barre latérale est fixe.
const DESKTOP_QUERY = '(min-width: 1025px)';

/**
 * Raccourci Ctrl + K (Cmd + K sur Mac) : ferme ou rouvre la barre latérale.
 * Sur grand écran, `collapsed` indique que la barre est fermée et `expand` la rouvre ; sur petit écran, bascule le menu coulissant.
 */
export function useSidebarShortcut(setDrawerOpen: Dispatch<SetStateAction<boolean>>) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return;
      // Sans cela, le navigateur placerait le curseur dans sa barre de recherche.
      event.preventDefault();
      if (event.repeat) return;
      if (window.matchMedia(DESKTOP_QUERY).matches) setCollapsed((value) => !value);
      else setDrawerOpen((open) => !open);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setDrawerOpen]);

  const expand = useCallback(() => setCollapsed(false), []);
  return { collapsed, expand };
}
