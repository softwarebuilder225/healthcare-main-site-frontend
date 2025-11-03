/***
 * Signup Types
 ***/
export interface RegisterData {
  name?: string;
  email: string;
  password: string;
  userType?: "patient" | "sponsor" | "sponsor-admin";
  firstName?: string;
  lastName?: string;
}

export interface UserOrg {
  id: string;
  name: string;
  org_type: string;
  org_uq_id: string;
  is_active?: boolean;
  logo_url?: string | null;
  role: string;
  user_id: number;
  description?: string | null;
  website?: string | null;
  address?: {
    address1: string | null;
    address2: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
  };
  contact?: {
    phone: string | null;
    email: string | null;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  userType?: string;
  access_token?: string; // Optional, if your API returns a token
  image?: string | null;
  is_email_verified?: boolean;
  has_password?: boolean | true;
  kitsa_admin?: boolean | false;
  user?: {
    id: string;
    name?: string;
    email: string;
    role?: string;
    is_email_verified?: boolean;
    userType?: string;
    image?: string | null;
  };
  provider?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string; // Registration might return a token
  error?: string;
}

export interface SignUpFormData {
  name: string;
  email: string;
  password: string;
  userType: "patient" | "site-staff" | "sponsor-cro";
}

export interface SignUpFormErrors {
  name: boolean;
  email: boolean;
  password: boolean;
  userType: boolean;
}

/***
 * Verify Email Types
 ***/

export interface VerifyEmailData {
  email: string;
  token: string;
  password?: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
  user?: User;
  auth_token?: string; // Some APIs return an auth token after verification
  error?: string;
}

/***
 * Login Types
 ***/

export interface LoginData {
  email: string;
  password: string;
}

export interface LoginErrors {
  email: boolean;
  password: boolean;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string; // Often login responses include auth token
  error?: string;
  roles?: string[];
}

/***
 * Forgot Password Types
 ***/
export interface ForgotPasswordData {
  email: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  token?: string;
  error?: string;
}

/***
 * Reset Password Types
 **/

export interface ResetPasswordProps {
  token?: string;
  email?: string;
}

export interface ResetPasswordData {
  email: string;
  token?: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  status?: string;
  error?: string;
}

/***
 * OAuth Types
 ***/

export interface GoogleOAuthCallbackData {
  code: string;
  state: string;
}

export interface OAuthUser {
  id: string;
  email: string;
  name: string;
  image?: string;
  is_email_verified: boolean;
  kitsa_admin?: boolean;
}

export interface GoogleOAuthCallbackResponse {
  status: string;
  data: {
    access_token: string;
    token_type: string;
    expires_at: string;
    user: OAuthUser;
    session_token: string;
    is_new_user: boolean;
    provider: string;
    redirect_uri: string;
    has_password: boolean;
  };
  message?: string;
}

export type OAuthData = {
  access_token: string;
  user: {
    id: string | number;
    email: string;
    name: string;
    image?: string | null;
    is_email_verified: boolean;
    has_password?: boolean;
    kitsa_admin?: boolean;
  };
  session_token?: string;
  provider: string;
};

export interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  fetchUserOrgData: (userId: string) => Promise<any>;
  login: (loginData: LoginData) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  openSignInModal: () => void;
  loading: boolean;
  handleOAuthSuccess: (oauthData: OAuthData) => Promise<boolean>;
}
