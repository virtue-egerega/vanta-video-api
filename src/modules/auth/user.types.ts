export interface CurrentUser {
  id: string;
  email: string;
  role: string;
}

export interface SupabaseJwtClaims {
  sub: string;
  email?: string;
  role?: string;
  app_metadata?: Record<string, unknown>;
  exp: number;
  iat: number;
}
