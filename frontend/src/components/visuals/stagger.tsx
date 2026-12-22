import { createContext, useContext } from 'react';

/** Provides a zero-based index to cards rendered inside a grid so they reveal in sequence. */
export const StaggerIndexContext = createContext(0);

export const useStaggerIndex = (): number => useContext(StaggerIndexContext);
