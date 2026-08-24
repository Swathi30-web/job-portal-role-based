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

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // RESTORE USER
  // ==========================================

  useEffect(() => {
    const restoreUser = async () => {
      const storedUser =
        localStorage.getItem("jobPortalUser");

      if (!storedUser) {
        setLoading(false);
        return;
      }

      try {
        const parsedUser: User =
          JSON.parse(storedUser);

        if (!parsedUser?.id) {
          localStorage.removeItem(
            "jobPortalUser"
          );

          setUser(null);
          setLoading(false);
          return;
        }

        try {
          const response = await api.get<User>(
            `/users/${parsedUser.id}`
          );

          setUser(response.data);

          localStorage.setItem(
            "jobPortalUser",
            JSON.stringify(response.data)
          );
        } catch (error) {
          console.warn(
            "Could not refresh user from API. Using saved user.",
            error
          );

          setUser(parsedUser);
        }
      } catch (error) {
        console.error(
          "Invalid stored user:",
          error
        );

        localStorage.removeItem(
          "jobPortalUser"
        );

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
      const cleanEmail = email
        .trim()
        .toLowerCase();

      const cleanPassword =
        password.trim();

      if (!cleanEmail || !cleanPassword) {
        return false;
      }

      const response = await api.get<User[]>(
        "/users"
      );

      const loggedUser =
        response.data.find(
          (item) =>
            item.email
              ?.trim()
              .toLowerCase() === cleanEmail &&
            item.password === cleanPassword &&
            item.role === role
        );

      if (!loggedUser) {
        console.log(
          "Invalid login:",
          cleanEmail,
          role
        );

        return false;
      }

      setUser(loggedUser);

      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(loggedUser)
      );

      return true;
    } catch (error: any) {
      console.error(
        "LOGIN ERROR:",
        error?.response?.data ||
          error?.message ||
          error
      );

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

      const cleanEmail = email
        .trim()
        .toLowerCase();

      const cleanPassword =
        password.trim();

      // Validate fields
      if (
        !cleanName ||
        !cleanEmail ||
        !cleanPassword
      ) {
        console.log(
          "Registration fields are empty"
        );

        return false;
      }

      // --------------------------------------
      // GET USERS
      // --------------------------------------

      const response = await api.get<User[]>(
        "/users"
      );

      // --------------------------------------
      // CHECK DUPLICATE EMAIL
      // --------------------------------------

      const emailExists =
        response.data.some(
          (item) =>
            item.email
              ?.trim()
              .toLowerCase() === cleanEmail
        );

      if (emailExists) {
        console.log(
          "Email already exists:",
          cleanEmail
        );

        return false;
      }

      // --------------------------------------
      // CREATE USER OBJECT
      // --------------------------------------

      const newUser: any = {
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        role,
      };

      // HR company
      if (role === "hr") {
        newUser.company =
          company?.trim() || "";
      }

      // Candidate default fields
      if (role === "candidate") {
        newUser.phone = "";
        newUser.location = "";
        newUser.skills = [];
        newUser.experience = "";
        newUser.resume = "";
      }

      console.log(
        "Registering user:",
        newUser
      );

      // --------------------------------------
      // POST USER
      // --------------------------------------

      const created =
        await api.post<User>(
          "/users",
          newUser
        );

      console.log(
        "Created user:",
        created.data
      );

      if (!created.data?.id) {
        console.error(
          "User created but ID missing"
        );

        return false;
      }

      // --------------------------------------
      // AUTO LOGIN
      // --------------------------------------

      setUser(created.data);

      localStorage.setItem(
        "jobPortalUser",
        JSON.stringify(created.data)
      );

      return true;
    } catch (error: any) {
      console.error(
        "REGISTER ERROR:",
        error?.response?.data ||
          error?.response?.status ||
          error?.message ||
          error
      );

      return false;
    }
  };

  // ==========================================
  // REFRESH USER
  // ==========================================

  const refreshUser =
    async (): Promise<void> => {
      if (!user?.id) {
        return;
      }

      try {
        const response =
          await api.get<User>(
            `/users/${user.id}`
          );

        setUser(response.data);

        localStorage.setItem(
          "jobPortalUser",
          JSON.stringify(response.data)
        );
      } catch (error: any) {
        console.error(
          "REFRESH USER ERROR:",
          error?.response?.data ||
            error?.message ||
            error
        );
      }
    };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    setUser(null);

    localStorage.removeItem(
      "jobPortalUser"
    );
  };

  // ==========================================
  // PROVIDER
  // ==========================================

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

// ==========================================
// USE AUTH
// ==========================================

export function useAuth(): AuthContextType {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}