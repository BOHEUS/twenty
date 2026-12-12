// creditsUsed is Hunter's X-Credits-Used header, absent on older responses
export type HunterRequestResult =
  | { status: 'found'; json: Record<string, unknown>; creditsUsed?: number }
  | { status: 'found_list'; items: unknown[]; creditsUsed?: number }
  | { status: 'not_found' }
  | { status: 'error'; httpStatus: number; message: string };
