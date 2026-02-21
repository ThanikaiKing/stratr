'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { DataService } from './service';
import { dexieDataService } from './dexie/service';

const DataContext = createContext<DataService | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  // In the future, we could swap this out based on config/env
  return (
    <DataContext.Provider value={dexieDataService}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
