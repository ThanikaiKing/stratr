'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { DataService } from './service';
import { supabaseDataService } from './supabase/service';

const DataContext = createContext<DataService | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  return (
    <DataContext.Provider value={supabaseDataService}>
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
