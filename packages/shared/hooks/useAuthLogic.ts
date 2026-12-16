import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import {
  GET_USER,
  GOOGLE_SIGN_IN,
  SIGN_IN,
  SIGN_UP,
} from "../graphql/queries";
import type {
  GoogleSignInMutation,
  GetUserQuery,
  SignInMutation,
  SignUpMutation,
  UserType,
} from "../graphql/generated/graphql";

type PartialUserUpdate = Partial<Omit<UserType, "profile">> & {
  profile?: Partial<NonNullable<UserType["profile"]>> | null;
};

type AuthTokens = {
  accessToken: string;
  sessionToken?: string;
  refreshToken: string;
};

interface AuthLogicOptions {
  getTokens: () => Promise<{ accessToken: string | null }>;
  storeTokens: (tokens: AuthTokens) => Promise<void>;
  clearStoredData: () => Promise<void>;
  onError?: (action: "signIn" | "signUp" | "signOut", error: unknown) => void;
  onSignedOut?: () => void;
}

export function useAuthLogic({
  getTokens,
  storeTokens,
  clearStoredData,
  onError,
  onSignedOut,
}: AuthLogicOptions) {
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setToken] = useState<string | null>(null);
  const [signInMutation] = useMutation<SignInMutation>(SIGN_IN);
  const [signUpMutation] = useMutation<SignUpMutation>(SIGN_UP);
  const [googleSignInMutation] = useMutation<GoogleSignInMutation>(GOOGLE_SIGN_IN);
  const [getUserQuery, { data: userData }] = useLazyQuery<GetUserQuery>(GET_USER, {
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const tokens = await getTokens();
        if (tokens.accessToken) {
          setToken(tokens.accessToken);
          const { data } = await getUserQuery();
          if (active && data?.user) setUser(data.user as UserType);
        }
      } catch (error) {
        console.error("Error loading stored auth:", error);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [getTokens, getUserQuery]);

  useEffect(() => {
    if (userData?.user) setUser(userData.user as UserType);
  }, [userData]);

  const acceptAuthPayload = async (payload: AuthTokens & { user: UserType }) => {
    await storeTokens(payload);
    setToken(payload.accessToken);
    setUser(payload.user);
  };

  const signIn = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const { data } = await signInMutation({ variables: { email, password } });
      const payload = data?.signIn?.ok ? data.signIn.authPayload : null;
      if (!payload) return false;
      await acceptAuthPayload(payload as AuthTokens & { user: UserType });
      return true;
    } catch (error) {
      onError?.("signIn", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const [firstName, ...lastNameParts] = name.trim().split(" ");
      const { data } = await signUpMutation({
        variables: {
          firstName: firstName ?? "",
          lastName: lastNameParts.length ? lastNameParts.join(" ") : undefined,
          email,
          password,
        },
      });
      const payload = data?.signUp?.ok ? data.signUp.authPayload : null;
      if (!payload) return false;
      await acceptAuthPayload(payload as AuthTokens & { user: UserType });
      return true;
    } catch (error) {
      onError?.("signUp", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogleIdToken = async (idToken: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const { data } = await googleSignInMutation({ variables: { idToken } });
      const payload = data?.googleSignIn?.ok ? data.googleSignIn.authPayload : null;
      if (!payload) return false;
      await acceptAuthPayload(payload as AuthTokens & { user: UserType });
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      await clearStoredData();
      setUser(null);
      setToken(null);
      onSignedOut?.();
    } catch (error) {
      onError?.("signOut", error);
    }
  };

  const updateUser = (updatedUser: PartialUserUpdate) => {
    setUser((previous) => {
      if (!previous) return previous;
      return {
        ...previous,
        ...updatedUser,
        profile: updatedUser.profile
          ? { ...previous.profile, ...updatedUser.profile }
          : previous.profile,
      } as UserType;
    });
  };

  return {
    user,
    isLoading,
    signIn,
    signUp,
    signInWithGoogleIdToken,
    signOut,
    updateUser,
    isAuthenticated: user !== null,
    needsOnboarding:
      user !== null &&
      user.profile?.isOnboardingCompleted === false &&
      user.profile?.hasSkippedOnboarding !== true,
  };
}

export type { PartialUserUpdate };
