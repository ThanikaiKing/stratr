'use client';

import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { DataService } from './service';
import { supabaseDataService } from './supabase/service';
import { dexieDataService } from './dexie/service';
import { isLocalDev } from '@/lib/utils';

const DataContext = createContext<DataService | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const service = useMemo(
    () => (isLocalDev() ? dexieDataService : supabaseDataService),
    []
  );

  return (
    <DataContext.Provider value={service}>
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
