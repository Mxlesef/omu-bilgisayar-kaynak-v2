"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import {
  ensureLocalUserRecord,
  getLocalUserModeration,
  isValidOmuEmail,
  normalizeEmail,
  OMU_DOMAIN_ERROR_MESSAGE,
  updateLocalUserModeration,
} from "@/lib/omu-auth";
import type { UserProfile, UserRole } from "@/types/community";

export interface AppUser extends UserProfile {
  emailVerified: boolean;
  isDemo: boolean;
}

export type ContributionBlockReason =
  | "unauthenticated"
  | "unverified"
  | "banned"
  | null;

export interface DemoSignInOptions {
  name?: string;
  email?: string;
  role?: UserRole;
  emailVerified?: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isFirebaseReady: boolean;
  isAdmin: boolean;
  canContribute: boolean;
  contributionBlockReason: ContributionBlockReason;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ verificationSent: boolean }>;
  signInWithGoogle: () => Promise<void>;
  signInDemoStudent: (opts?: string | DemoSignInOptions) => void;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isFirebaseReady: false,
  isAdmin: false,
  canContribute: false,
  contributionBlockReason: "unauthenticated",
  signInWithEmail: async () => {},
  registerWithEmail: async () => ({ verificationSent: false }),
  signInWithGoogle: async () => {},
  signInDemoStudent: () => {},
  resendVerificationEmail: async () => {},
  refreshAuthUser: async () => {},
  signOut: async () => {},
});

const DEMO_USER_STORAGE = "omu-cs-demo-user";
const isDemoModeAllowed =
  !isFirebaseConfigured && process.env.NODE_ENV !== "production";

async function syncUserProfileToFirestore(
  fbUser: FirebaseUser
): Promise<UserProfile> {
  let hasAdminClaim = false;
  try {
    const tokenResult = await fbUser.getIdTokenResult();
    hasAdminClaim = tokenResult.claims?.admin === true;
  } catch {
    hasAdminClaim = false;
  }

  const fallback: UserProfile = {
    uid: fbUser.uid,
    email: normalizeEmail(fbUser.email || ""),
    displayName:
      fbUser.displayName || fbUser.email?.split("@")[0] || "OMÜ Öğrencisi",
    role: hasAdminClaim ? "admin" : "student",
    warningCount: 0,
    isBanned: false,
    createdAt: new Date().toISOString(),
  };

  if (!db) return fallback;
  try {
    const ref = doc(db, "users", fbUser.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: fallback.uid,
        email: fallback.email,
        displayName: fallback.displayName,
        role: "student",
        warningCount: 0,
        isBanned: false,
        createdAt: serverTimestamp(),
      });
      return fallback;
    }
    const data = snap.data();
    const isAdminRole = hasAdminClaim || data?.role === "admin";
    return {
      uid: fbUser.uid,
      email: typeof data?.email === "string" ? data.email : fallback.email,
      displayName:
        typeof data?.displayName === "string"
          ? data.displayName
          : fallback.displayName,
      role: isAdminRole ? "admin" : "student",
      warningCount:
        typeof data?.warningCount === "number" ? data.warningCount : 0,
      isBanned: Boolean(data?.isBanned),
      createdAt:
        typeof data?.createdAt?.toDate === "function"
          ? data.createdAt.toDate().toISOString()
          : fallback.createdAt,
    };
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(
    () => Boolean(isFirebaseConfigured && auth) || isDemoModeAllowed
  );

  const buildAppUserFromFirebase = useCallback(
    async (fbUser: FirebaseUser): Promise<AppUser> => {
      const profile = await syncUserProfileToFirestore(fbUser);
      return {
        ...profile,
        emailVerified: fbUser.emailVerified,
        isDemo: false,
      };
    },
    []
  );

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          const fbEmail = fbUser.email || "";
          if (fbEmail && !isValidOmuEmail(fbEmail)) {
            await firebaseSignOut(auth!);
            setUser(null);
            setLoading(false);
            return;
          }
          const appUser = await buildAppUserFromFirebase(fbUser);
          setUser(appUser);
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }

    if (!isDemoModeAllowed) {
      return;
    }

    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(DEMO_USER_STORAGE);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<AppUser>;
          if (parsed.uid && parsed.email && isValidOmuEmail(parsed.email)) {
            const mod = ensureLocalUserRecord({
              uid: parsed.uid,
              email: parsed.email,
              displayName: parsed.displayName || "OMÜ Bilgisayar Öğrencisi",
              role: parsed.role === "admin" ? "admin" : "student",
            });
            setUser({
              uid: parsed.uid,
              email: mod.email,
              displayName: mod.displayName,
              role: mod.role,
              warningCount: mod.warningCount,
              isBanned: mod.isBanned,
              createdAt: mod.createdAt,
              emailVerified: parsed.emailVerified ?? true,
              isDemo: true,
            });
          }
        }
      } catch {
        // Ignore storage errors
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [buildAppUserFromFirebase]);

  const signInWithEmail = async (email: string, password: string) => {
    const cleanEmail = normalizeEmail(email);
    if (!isValidOmuEmail(cleanEmail)) {
      throw new Error(OMU_DOMAIN_ERROR_MESSAGE);
    }

    if (!isFirebaseConfigured || !auth) {
      if (!isDemoModeAllowed) {
        throw new Error(
          "Firebase kimlik doğrulama üretim ortamında yapılandırılmamış."
        );
      }
      // Allow testing email login smoothly in local demo mode
      const isAdminEmail = cleanEmail.startsWith("admin@");
      const uid = isAdminEmail
        ? "demo-omu-admin"
        : `demo-${cleanEmail.replace(/[^a-z0-9]/g, "-")}`;
      const displayName = isAdminEmail
        ? "OMÜ Moderatör"
        : cleanEmail.split("@")[0] || "OMÜ Öğrencisi";
      const mod = ensureLocalUserRecord({
        uid,
        email: cleanEmail,
        displayName,
        role: isAdminEmail ? "admin" : "student",
      });
      const demoUser: AppUser = {
        ...mod,
        emailVerified: true,
        isDemo: true,
      };
      setUser(demoUser);
      try {
        window.localStorage.setItem(
          DEMO_USER_STORAGE,
          JSON.stringify(demoUser)
        );
      } catch {
        // Ignore
      }
      return;
    }

    await signInWithEmailAndPassword(auth, cleanEmail, password);
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ verificationSent: boolean }> => {
    const cleanEmail = normalizeEmail(email);
    if (!isValidOmuEmail(cleanEmail)) {
      throw new Error(OMU_DOMAIN_ERROR_MESSAGE);
    }

    const cleanName = name.trim() || "OMÜ Öğrencisi";

    if (!isFirebaseConfigured || !auth) {
      if (!isDemoModeAllowed) {
        throw new Error(
          "Firebase kimlik doğrulama üretim ortamında yapılandırılmamış."
        );
      }
      const uid = `demo-${cleanEmail.replace(/[^a-z0-9]/g, "-")}`;
      const mod = ensureLocalUserRecord({
        uid,
        email: cleanEmail,
        displayName: cleanName,
        role: "student",
      });
      const demoUser: AppUser = {
        ...mod,
        emailVerified: false,
        isDemo: true,
      };
      setUser(demoUser);
      try {
        window.localStorage.setItem(
          DEMO_USER_STORAGE,
          JSON.stringify(demoUser)
        );
      } catch {
        // Ignore
      }
      return { verificationSent: true };
    }

    const cred = await createUserWithEmailAndPassword(
      auth,
      cleanEmail,
      password
    );
    await updateProfile(cred.user, { displayName: cleanName });
    await sendEmailVerification(cred.user);
    const appUser = await buildAppUserFromFirebase(cred.user);
    setUser(appUser);
    return { verificationSent: true };
  };

  const signInWithGoogle = async () => {
    if (!auth) {
      throw new Error(
        "Firebase yapılandırılmamış. Yerel modda OMÜ e-posta formunu veya demo butonlarını kullanabilirsiniz."
      );
    }
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const fbEmail = cred.user.email || "";
    if (!isValidOmuEmail(fbEmail)) {
      await firebaseSignOut(auth);
      throw new Error(OMU_DOMAIN_ERROR_MESSAGE);
    }
  };

  const signInDemoStudent = (opts?: string | DemoSignInOptions) => {
    if (!isDemoModeAllowed) {
      return;
    }
    const config: DemoSignInOptions =
      typeof opts === "string" ? { name: opts } : (opts ?? {});
    const role: UserRole = config.role ?? "student";
    const email = normalizeEmail(
      config.email ||
        (role === "admin" ? "admin@omu.edu.tr" : "ogrenci@stu.omu.edu.tr")
    );
    if (!isValidOmuEmail(email)) {
      throw new Error(OMU_DOMAIN_ERROR_MESSAGE);
    }
    const uid =
      role === "admin"
        ? "demo-omu-admin"
        : config.emailVerified === false
          ? "demo-omu-unverified"
          : "demo-omu-student";
    const displayName =
      config.name ||
      (role === "admin"
        ? "OMÜ Moderatör"
        : config.emailVerified === false
          ? "Doğrulanmamış Öğrenci"
          : "OMÜ Bilgisayar Öğrencisi");

    const mod = ensureLocalUserRecord({
      uid,
      email,
      displayName,
      role,
    });
    const demoUser: AppUser = {
      ...mod,
      emailVerified: config.emailVerified ?? true,
      isDemo: true,
    };
    setUser(demoUser);
    try {
      window.localStorage.setItem(DEMO_USER_STORAGE, JSON.stringify(demoUser));
    } catch {
      // Ignore
    }
  };

  const resendVerificationEmail = async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      await sendEmailVerification(auth.currentUser);
      return;
    }
    if (user?.isDemo) {
      updateLocalUserModeration(user.uid, (curr) => curr);
    }
  };

  const refreshAuthUser = useCallback(async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      await auth.currentUser.reload();
      const updated = await buildAppUserFromFirebase(auth.currentUser);
      setUser(updated);
      return;
    }

    if (!isDemoModeAllowed) {
      return;
    }

    setUser((prev) => {
      if (!prev || !prev.isDemo) return prev;
      const mod = getLocalUserModeration(prev.uid);
      // In demo mode, pressing "Doğrulamayı Yenile" completes simulated verification
      const next: AppUser = {
        ...prev,
        role: mod?.role ?? prev.role,
        warningCount: mod?.warningCount ?? prev.warningCount,
        isBanned: mod?.isBanned ?? prev.isBanned,
        emailVerified: true,
      };
      try {
        window.localStorage.setItem(DEMO_USER_STORAGE, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, [buildAppUserFromFirebase]);

  const signOut = async () => {
    // Firebase oturumu her durumda kapatılmalı: kullanıcı durumu demo
    // görünse bile gerçek bir Firebase oturumu açık kalmamalı.
    if (auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    try {
      window.localStorage.removeItem(DEMO_USER_STORAGE);
    } catch {
      // Ignore
    }
  };

  const isAdmin = Boolean(user && user.role === "admin" && !user.isBanned);
  const contributionBlockReason: ContributionBlockReason = !user
    ? "unauthenticated"
    : user.isBanned
      ? "banned"
      : !user.emailVerified
        ? "unverified"
        : null;
  const canContribute = contributionBlockReason === null;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseReady: isFirebaseConfigured,
        isAdmin,
        canContribute,
        contributionBlockReason,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        signInDemoStudent,
        resendVerificationEmail,
        refreshAuthUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
