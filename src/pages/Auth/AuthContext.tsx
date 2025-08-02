import React, { createContext, useContext, useState, useEffect } from "react";
import { getInfoUser } from "../../services/AuthService";

interface User {
  id: number;
  displayName: string;
  roleId: number;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  refetchUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  setUser: () => {},
  refetchUser: async () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // In AuthContext.tsx
const refetchUser = async () => {
  setLoading(true);
  try {
    const userData = await getInfoUser();
    setUser(userData);
    return userData; // Return user data
  } catch (err) {
    setUser(null);
    throw err;
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    refetchUser();
  }, []);

  const logout = async () => {
    setUser(null);
    // Có thể gọi API logout ở đây nếu backend có hỗ trợ
  };

  return (
    <AuthContext.Provider value={{ user, loading, setUser, refetchUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
