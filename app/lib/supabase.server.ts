import {
	type CookieOptions,
	createServerClient,
	parseCookieHeader,
	serializeCookieHeader,
} from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppLoadContext } from "react-router";
import type { Database } from "./database.types";

/**
 * Create a per-request Supabase SSR client bound to Cloudflare Workers env and HTTP cookies.
 * Forward the returned `headers` on loader/action Responses to persist refreshed session cookies.
 */
export function createSupabaseServerClient(
	request: Request,
	context: AppLoadContext,
) {
	const headers = new Headers();
	const env = context.cloudflare.env;

	const supabaseUrl =
		env.SUPABASE_URL ||
		env.VITE_SUPABASE_URL ||
		import.meta.env.VITE_SUPABASE_URL;
	const supabaseAnonKey =
		env.SUPABASE_ANON_KEY ||
		env.VITE_SUPABASE_ANON_KEY ||
		import.meta.env.VITE_SUPABASE_ANON_KEY;

	if (!supabaseUrl || !supabaseAnonKey) {
		throw new Error(
			"Missing Supabase environment variables (SUPABASE_URL / SUPABASE_ANON_KEY).",
		);
	}

	const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
		cookies: {
			getAll() {
				return parseCookieHeader(request.headers.get("Cookie") ?? "").map(
					(cookie) => ({
						name: cookie.name,
						value: cookie.value ?? "",
					}),
				);
			},
			setAll(
				cookiesToSet: {
					name: string;
					value: string;
					options: CookieOptions;
				}[],
			) {
				for (const { name, value, options } of cookiesToSet) {
					headers.append(
						"Set-Cookie",
						serializeCookieHeader(name, value, options),
					);
				}
			},
		},
	}) as unknown as SupabaseClient<Database>;

	return { supabase, headers };
}
