import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";
import type { User, Role } from "../types";

import api from "../services/api";

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string,
    role: Role
  ) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    role: Role,
    company?: string
  ) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface Props {
  children: ReactNode;
}

// LocalStorage key for backup/persisted users on Vercel
const LOCAL_USERS_KEY = "job_portal_registered_users";

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper to get locally stored users
  const getLocalUsers = (): User[] => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "[]");
    } catch {
      return [];
    }
  };

  // Helper to save user locally
  const saveLocalUser = (newUser: User) => {
    try {
      const localUsers = getLocalUsers();
      const filtered = localUsers.filter((u) => u.id !== newUser.id);
      filtered.push(newUser);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error("Failed to save local user", e);
    }
  };

  // ==========================================
  // RESTORE USER
  // ==========================================

  useEffect(() => {
    const restoreUser = async () => {
      const storedUser = localStorage.getItem("jobPortalUser");

      if (!storedUser) {
        setLoading(false);
        return;
      }

      try {
        const parsedUser: User = JSON.parse(storedUser);

        if (!parsedUser?.id) {
          localStorage.removeItem("jobPortalUser");
          setUser(null);
          setLoading(false);
          return;
        }

        try {
          const response = await api.get<User>(`/users/${parsedUser.id}`);
          setUser(response.data);
          localStorage.setItem("jobPortalUser", JSON.stringify(response.data));
        } catch (error) {
          // If API fails, keep the stored user
          setUser(parsedUser);
        }
      } catch (error) {
        console.error("Invalid stored user:", error);
        localStorage.removeItem("jobPortalUser");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreUser();
  }, []);

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (
    email: string,
    password: string,
    role: Role
  ): Promise<boolean> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();

      if (!cleanEmail || !cleanPassword) return false;

      let allUsers: User[] = [];

      // 1. Try to fetch users from backend API
      try {
        const response = await api.get<User[]>("/users");
        if (Array.isArray(response.data)) {
          allUsers = response.data;
        }
      } catch (err) {
        console.warn("Backend API unreachable for login, checking local users");
      }

      // 2. Combine with locally registered users
      const localUsers = getLocalUsers();
      const mergedUsers = [...allUsers, ...localUsers];

      const loggedUser = mergedUsers.find(
        (item) =>
          item.email?.trim().toLowerCase() === cleanEmail &&
          item.password === cleanPassword &&
          item.role === role
      );

      if (!loggedUser) {
        console.log("Invalid credentials or role:", cleanEmail, role);
        return false;
      }

      setUser(loggedUser);
      localStorage.setItem("jobPortalUser", JSON.stringify(loggedUser));
      return true;
    } catch (error: any) {
      console.error("LOGIN ERROR:", error);
      return false;
    }
  };

  // ==========================================
  // REGISTER
  // ==========================================

  const register = async (
    name: string,
    email: string,
    password: string,
    role: Role,
    company?: string
  ): Promise<boolean> => {
    try {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();

      if (!cleanName || !cleanEmail || !cleanPassword) {
        return false;
      }

      // 1. Check if email already exists (Server + Local)
      let allUsers: User[] = [];
      try {
        const existingUsers = await api.get<User[]>("/users");
        if (Array.isArray(existingUsers.data)) {
          allUsers = existingUsers.data;
        }
      } catch (err) {
        console.warn("Could not fetch remote users for pre-check:", err);
      }

      const localUsers = getLocalUsers();
      const combinedUsers = [...allUsers, ...localUsers];

      const emailExists = combinedUsers.some(
        (item) => item.email?.trim().toLowerCase() === cleanEmail
      );

      if (emailExists) {
        console.log("Email already registered:", cleanEmail);
        return false;
      }

      // 2. Prepare user object
      const newUser: any = {
        id: String(Date.now()), // Unique ID
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        role,
        phone: "",
        location: "Chennai",
      };

      if (role === "hr") {
        newUser.company = company?.trim() || "Tech Solutions";
      }

      if (role === "candidate") {
        newUser.skills = ["React", "JavaScript"];
        newUser.experience = "Fresher";
        newUser.resume = "";
      }

      // 3. Try to save on Backend API, and also save locally
      try {
        const created = await api.post<User>("/users", newUser);
        if (created?.data) {
          newUser.id = created.data.id || newUser.id;
        }
      } catch (apiError) {
        console.warn("API write failed (Vercel read-only). Saved to LocalStorage successfully.");
      }

      // Save locally so login and session always work seamlessly
      saveLocalUser(newUser);
      setUser(newUser);
      localStorage.setItem("jobPortalUser", JSON.stringify(newUser));

      return true;
    } catch (error: any) {
      console.error("REGISTER ERROR:", error);
      return false;
    }
  };

  // ==========================================
  // REFRESH USER
  // ==========================================

  const refreshUser = async (): Promise<void> => {
    if (!user?.id) return;

    try {
      const response = await api.get<User>(`/users/${user.id}`);
      setUser(response.data);
      localStorage.setItem("jobPortalUser", JSON.stringify(response.data));
    } catch (error: any) {
      // If API fails, keep current state
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    setUser(null);
    localStorage.removeItem("jobPortalUser");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        refreshUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}