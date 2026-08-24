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

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ----------------------------------
  // RESTORE USER AFTER PAGE REFRESH
  // ----------------------------------
  useEffect(() => {
    const restoreUser = async () => {
      const storedUser = localStorage.getItem("jobPortalUser");

      if (!storedUser) {
        setLoading(false);
        return;
      }

      try {
        const parsedUser: User = JSON.parse(storedUser);

        // Make sure stored user has an ID
        if (!parsedUser?.id) {
          localStorage.removeItem("jobPortalUser");
          setUser(null);
          setLoading(false);
          return;
        }

        // Get latest user data from JSON Server
        try {
          const response = await api.get<User>(
            `/users/${parsedUser.id}`
          );

          setUser(response.data);

          localStorage.setItem(
            "jobPortalUser",
            JSON.stringify(response.data)
          );
        } catch {
          // If API is temporarily unavailable,
          // use locally stored user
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

  // ----------------------------------
  // LOGIN
  // ----------------------------------
  const login = async (
    email: string,
    password: string,
    role: Role
  ): Promise<boolean> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();

      const response = await api.get<User[]>("/users");

      const loggedUser = response.data.find(
        (item) =>
          item.email?.trim().toLowerCase() === cleanEmail &&
          item.password === cleanPassword &&
          item.role === role
      );

      if (!loggedUser) {
        return false;
      }

      // Save user in React state
      setUser(loggedUser);

      // Save user in localStorage
      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(loggedUser)
      );

      return true;
    } catch (error) {
      console.error("Login API error:", error);

      return false;
    }
  };

  // ----------------------------------
  // REGISTER
  // ----------------------------------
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

      // Get existing users
      const response = await api.get<User[]>("/users");

      // Check duplicate email
      const alreadyExists = response.data.some(
        (item) =>
          item.email?.trim().toLowerCase() === cleanEmail
      );

      if (alreadyExists) {
        return false;
      }

      const newUser: Record<string, unknown> = {
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        role,
      };

      // HR company
      if (role === "hr" && company?.trim()) {
        newUser.company = company.trim();
      }

      const created = await api.post<User>(
        "/users",
        newUser
      );

      if (!created.data?.id) {
        return false;
      }

      // Automatically login after registration
      setUser(created.data);

      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(created.data)
      );

      return true;
    } catch (error) {
      console.error("Registration API error:", error);

      return false;
    }
  };

  // ----------------------------------
  // REFRESH USER
  // ----------------------------------
  const refreshUser = async (): Promise<void> => {
    if (!user?.id) {
      return;
    }

    try {
      const response = await api.get<User>(
        `/users/${user.id}`
      );

      setUser(response.data);

      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(response.data)
      );
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  // ----------------------------------
  // LOGOUT
  // ----------------------------------
  const logout = () => {
    setUser(null);

    localStorage.removeItem("jobPortalUser");
  };

  // ----------------------------------
  // PROVIDER
  // ----------------------------------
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

// ----------------------------------
// USE AUTH HOOK
// ----------------------------------
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}