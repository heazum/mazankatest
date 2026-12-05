import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let browserClient: SupabaseClient<Database> | undefined;

/**
 * Return a singleton Supabase browser client configured with public VITE_ env vars.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> {
	if (browserClient) return browserClient;

	const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
	const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

	if (!supabaseUrl || !supabaseAnonKey) {
		throw new Error(
			"Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.",
		);
	}

	browserClient = createBrowserClient(
		supabaseUrl,
		supabaseAnonKey,
	) as unknown as SupabaseClient<Database>;
	return browserClient;
}
