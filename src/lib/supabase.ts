import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!url || !key) {
  throw new Error('Missing Supabase settings. Copy .env.example to .env, fill it in, then restart npm run dev.')
}

// The anon key is public by design. Security comes from Row Level Security in the database.
export const supabase = createClient(url, key)
