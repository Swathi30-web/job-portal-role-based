import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";
import type { User } from "../types";

import api from "../services/api";

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string
  ) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    role: "candidate" | "hr",
    company?: string
  ) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(
    null
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser =
      localStorage.getItem("jobPortalUser");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error(
          "Invalid stored user:",
          error
        );

        localStorage.removeItem("jobPortalUser");
      }
    }

    setLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const cleanEmail = email.trim();
      const cleanPassword = password.trim();

      const response = await api.get<User[]>(
        "/users",
        {
          params: {
            email: cleanEmail,
          },
        }
      );

      if (response.data.length === 0) {
        return false;
      }

      const loggedUser = response.data[0];

      if (loggedUser.password !== cleanPassword) {
        return false;
      }

      setUser(loggedUser);

      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(loggedUser)
      );

      return true;
    } catch (error) {
      console.error(
        "Login API error:",
        error
      );

      return false;
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: "candidate" | "hr",
    company?: string
  ): Promise<boolean> => {
    try {
      const cleanEmail = email.trim();

      // Check if user already exists
      const existing = await api.get<User[]>("/users", {
        params: { email: cleanEmail },
      });

      if (existing.data.length > 0) {
        return false; // Email already taken
      }

      // Create new user object including company if role is HR
      const newUser: any = {
        name: name.trim(),
        email: cleanEmail,
        password: password.trim(),
        role,
      };

      if (role === "hr" && company) {
        newUser.company = company.trim();
      }

      const response = await api.post<User>("/users", newUser);
      const createdUser = response.data;

      setUser(createdUser);
      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(createdUser)
      );

      return true;
    } catch (error) {
      console.error("Registration API error:", error);
      return false;
    }
  };

  const refreshUser = async () => {
    if (!user) return;
    try { 
      const response = await api.get<User>(`/users/${user.id}`); 
      setUser(response.data); 
      localStorage.setItem("jobPortalUser", JSON.stringify(response.data)); 
    } catch { /* keep current user */ }
  };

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

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}