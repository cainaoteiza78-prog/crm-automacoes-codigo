export type UserRole = 'admin' | 'sdr' | 'closer';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  sdrName?: string; // maps to the SDR name in leads data
}

export interface SessionPayload {
  userId: string;
  username: string;
  name: string;
  role: UserRole;
  sdrName?: string;
  /** token_version da conta na emissão (sessão revogável). Ausente = 0. */
  tv?: number;
  iat: number;
  exp: number;
}
