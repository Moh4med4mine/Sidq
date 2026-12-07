import { createContext, useContext } from 'react';

export interface AppActions {
  isPro: boolean;
  /** Ouvre la modale d'activation de la licence Pro */
  openProModal: () => void;
  /** Marque qu'un export a eu lieu durant cette session (désactive l'alerte anti-perte) */
  markExported: () => void;
}

export const AppContext = createContext<AppActions>({
  isPro: false,
  openProModal: () => {},
  markExported: () => {},
});

export function useApp() {
  return useContext(AppContext);
}
