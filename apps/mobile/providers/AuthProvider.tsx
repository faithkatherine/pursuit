import React, { createContext, useContext, useMemo } from "react";
import { Alert, Platform } from "react-native";
import * as AuthSession from "expo-auth-session";
import { useAuthLogic } from "@shared/hooks/useAuthLogic";
import { clearAllData, getTokens, storeTokens } from "@mobile/utils/secureStorage";
import type { UserType } from "@shared/graphql/generated/graphql";
import { resetLocationSession } from "hooks/useLocation";

type AuthContextType = ReturnType<typeof useAuthLogic> & {
  signInWithGoogle: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export { AuthContext };

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const discovery = AuthSession.useAutoDiscovery("https://accounts.google.com");
  const clientId = useMemo(() => {
    if (Platform.OS === "ios") return process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || "";
    if (Platform.OS === "android") return process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || "";
    return process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "";
  }, []);
  const redirectUri = useMemo(() => {
    if (Platform.OS === "ios") {
      return "com.googleusercontent.apps.924582733350-h1v2t6aufre40fsgslfkausj4piiedvt:/oauth2redirect/google";
    }
    return "com.googleusercontent.apps.924582733350-7decpkks5mecejcju75131fm7qnva9dd:/oauth2redirect/google";
  }, []);
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId,
      scopes: ["openid", "profile", "email"],
      responseType: AuthSession.ResponseType.Code,
      redirectUri,
      prompt: AuthSession.Prompt.SelectAccount,
      usePKCE: true,
    },
    discovery,
  );

  const auth = useAuthLogic({
    getTokens,
    storeTokens,
    clearStoredData: clearAllData,
    onError: (action, error) => {
      console.error(`${action} error:`, error);
      if (action === "signIn") Alert.alert("Sign In Failed", "Invalid email or password.");
      if (action === "signUp") Alert.alert("Sign Up Failed", "Please check your information and try again.");
      if (action === "signOut") console.error("Sign out error:", error);
    },
    onSignedOut: resetLocationSession,
  });

  React.useEffect(() => {
    if (response?.type === "error") console.error("OAuth response error:", response.error);
  }, [response]);

  const signInWithGoogle = async (): Promise<boolean> => {
    try {
      if (!request) {
        Alert.alert("Error", "Google OAuth not ready. Please try again.");
        return false;
      }
      const result = await promptAsync();
      if (result.type === "cancel" || result.type === "dismiss") return false;
      if (result.type === "error") {
        console.error("OAuth error:", result.error);
        Alert.alert("Google Sign In Failed", `Error: ${result.error?.message || "Unknown error"}`);
        return false;
      }
      if (result.type !== "success") {
        Alert.alert("Google Sign In Failed", "Please try again later.");
        return false;
      }

      const authCode = result.params.code;
      if (!authCode) throw new Error("No authorization code received from Google");
      if (!discovery) throw new Error("Discovery document not available");
      const tokenResult = await AuthSession.exchangeCodeAsync(
        {
          clientId,
          code: authCode,
          redirectUri,
          extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : {},
        },
        discovery,
      );
      if (!tokenResult.idToken) {
        Alert.alert("Google Sign In Failed", "Failed to get authentication token from Google.");
        return false;
      }
      const succeeded = await auth.signInWithGoogleIdToken(tokenResult.idToken);
      if (!succeeded) Alert.alert("Google Sign In Failed", "Authentication failed. Please try again.");
      return succeeded;
    } catch (error) {
      console.error("Google sign in error:", error);
      Alert.alert("Google Sign In Failed", "Please try again later.");
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ ...auth, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export type { UserType };
