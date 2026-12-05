import { createContext, useContext } from 'react';

/**
 * DOM node inside the mobile header where a page can portal extra controls
 * (e.g. the Ráno / Den / Večer switch on Today). Null until mounted.
 */
export const HeaderSlotContext = createContext<HTMLDivElement | null>(null);

export function useHeaderSlot() {
  return useContext(HeaderSlotContext);
}
