'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from './client';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface UseSupabaseQueryOptions<T> {
  queryFn: () => Promise<T>;
  /** Supabase table names to subscribe to for realtime changes */
  tables: string[];
  /** React dependency array -- refetch when these change */
  deps?: unknown[];
  /** If true, skip the query entirely (returns undefined) */
  enabled?: boolean;
}

/**
 * Drop-in replacement for Dexie's useLiveQuery.
 * Fetches data via queryFn, then subscribes to Supabase Realtime
 * on the specified tables so the UI auto-refreshes on changes.
 */
export function useSupabaseQuery<T>(opts: UseSupabaseQueryOptions<T>): T | undefined {
  const { queryFn, tables, deps = [], enabled = true } = opts;
  const [data, setData] = useState<T | undefined>(undefined);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const mountedRef = useRef(true);

  const fetch = useCallback(async () => {
    if (!enabled) {
      setData(undefined);
      return;
    }
    try {
      const result = await queryFn();
      if (mountedRef.current) setData(result);
    } catch (err) {
      console.error('[useSupabaseQuery] fetch error:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    mountedRef.current = true;
    fetch();

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    if (enabled && tables.length > 0) {
      const channelName = `realtime-${tables.join('-')}-${Date.now()}`;
      let channel = supabase.channel(channelName);

      for (const table of tables) {
        channel = channel.on(
          'postgres_changes' as never,
          { event: '*', schema: 'public', table } as never,
          () => { fetch(); }
        );
      }

      channel.subscribe();
      channelRef.current = channel;
    }

    return () => {
      mountedRef.current = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetch, enabled]);

  return data;
}
