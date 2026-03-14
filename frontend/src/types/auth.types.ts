export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
    admin: AdminInfo;
}

export interface AdminInfo {
    id: number;
    username: string;
    email: string;
    full_name: string;
    role: string;
}

export interface AuthState {
    isAuthenticated: boolean;
    admin: AdminInfo | null;
    token: string | null;
    login: (credentials: LoginRequest) => Promise<void>;
    logout: () => void;
    setAuth: (token: string, admin: AdminInfo) => void;
}
