import { createClient } from '@supabase/supabase-js';
import { INTEGRATION_CONFIG } from '../config/integrations';

export const supabase = createClient(
  INTEGRATION_CONFIG.supabase.url,
  INTEGRATION_CONFIG.supabase.publishableKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    realtime: {
      params: {
        eventsPerSecond: 5,
      },
    },
  }
);
