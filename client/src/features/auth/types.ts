export type User = {
  id: string;
  email: string;
  createdAt: string;
  /** True once the address was confirmed with a link sent to it. */
  emailVerified?: boolean;
};

export type Workspace = {
  id: string;
  name: string;
  role: 'OWNER';
  createdAt: string;
};

export type CurrentSession = {
  user: User;
  workspaces: Workspace[];
  /** What this server does about email, so the app offers only what can work. */
  email?: { enabled: boolean; verificationRequired: boolean };
};

export type Credentials = { email: string; password: string };
