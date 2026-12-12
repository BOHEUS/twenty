export type ApolloApiResult<TData> =
  | { success: true; data: TData; phoneRequestId?: string }
  | { success: false; error: string; isAuthFailure: boolean };
