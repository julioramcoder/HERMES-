export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
};

// Lo que guardamos dentro del JWT
export type AccessTokenPayload = {
  userId: string;
  email: string;
  role: string;
};

export type RefreshTokenPayload = {
  userId: string;
};
