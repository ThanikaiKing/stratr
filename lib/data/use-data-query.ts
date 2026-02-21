'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { isLocalDev } from '@/lib/utils';
import { useSupabaseQuery } from './supabase/use-supabase-query';

interface UseDataQueryOptions<T> {
  queryFn: () => Promise<T>;
  tables: string[];
  deps?: unknown[];
  enabled?: boolean;
}

function useLocalQuery<T>(opts: UseDataQueryOptions<T>): T | undefined {
  const { queryFn, deps = [], enabled = true } = opts;
  const [data, setData] = useState<T | undefined>(undefined);
  const mountedRef = useRef(true);
  const versionRef = useRef(0);

  const fetch = useCallback(async () => {
    if (!enabled) {
      setData(undefined);
      return;
    }
    try {
      const result = await queryFn();
      if (mountedRef.current) setData(result);
    } catch (err) {
      console.error('[useLocalQuery] fetch error:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    mountedRef.current = true;
    fetch();
    return () => { mountedRef.current = false; };
  }, [fetch]);

  useEffect(() => {
    if (!enabled) return;
    const interval = setInterval(() => {
      versionRef.current++;
      fetch();
    }, 1000);
    return () => clearInterval(interval);
  }, [fetch, enabled]);

  return data;
}

/**
 * Backend-agnostic data fetching hook.
 * On localhost: polls Dexie via queryFn every second.
 * In production: uses Supabase realtime subscriptions.
 */
export function useDataQuery<T>(opts: UseDataQueryOptions<T>): T | undefined {
  const localResult = useLocalQuery<T>(isLocalDev() ? opts : { ...opts, enabled: false });
  const supabaseResult = useSupabaseQuery<T>(isLocalDev() ? { ...opts, enabled: false } : opts);

  return isLocalDev() ? localResult : supabaseResult;
}
