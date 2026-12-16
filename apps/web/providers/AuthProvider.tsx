import React, { createContext, useContext } from "react";
import { useAuthLogic } from "@shared/hooks/useAuthLogic";
import { webTokenStorage } from "@web/storage/webTokenStorage";

type AuthContextType = ReturnType<typeof useAuthLogic>;

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const getTokens = async () => {
  const tokens = await webTokenStorage.getTokens();
  return { accessToken: tokens.accessToken };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuthLogic({
    getTokens,
    storeTokens: webTokenStorage.storeTokens,
    clearStoredData: webTokenStorage.clearAllData,
    onError: (action, error) => console.error(`${action} error:`, error),
  });

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
