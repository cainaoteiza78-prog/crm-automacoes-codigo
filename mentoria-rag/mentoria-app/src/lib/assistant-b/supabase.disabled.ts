// Private source slice: no database connection or runtime override.
export interface RetrievalPort { rpc(name: string, args: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }> }
export function getSupabase(): RetrievalPort { throw new Error("PORTFOLIO_DATABASE_DISABLED") }
