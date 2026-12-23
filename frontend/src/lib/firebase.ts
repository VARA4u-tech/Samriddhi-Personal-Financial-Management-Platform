import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  initializeAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";

const config = {
  apiKey: import.meta.env["VITE_FIREBASE_API_KEY"],
  authDomain: import.meta.env["VITE_FIREBASE_AUTH_DOMAIN"],
  projectId: import.meta.env["VITE_FIREBASE_PROJECT_ID"],
  appId: import.meta.env["VITE_FIREBASE_APP_ID"],
};

// Resolve popups only when requested. Unconfigured builds still work offline.
export const auth = Object.values(config).every(Boolean)
  ? initializeAuth(
      initializeApp({
        ...config,
        messagingSenderId: import.meta.env["VITE_FIREBASE_MESSAGING_SENDER_ID"],
      }),
      { persistence: browserLocalPersistence },
    )
  : null;

export type AuthAction = "login" | "register" | "reset" | "google";

export async function authenticate(action: AuthAction, email: string, password: string) {
  if (!auth) throw new Error("Firebase is unavailable");
  switch (action) {
    case "google":
      return signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver);
    case "register":
      return createUserWithEmailAndPassword(auth, email, password);
    case "reset":
      return sendPasswordResetEmail(auth, email);
    case "login":
      return signInWithEmailAndPassword(auth, email, password);
  }
}

export async function logOut() {
  if (!auth) return;
  const { disablePush } = await import("./push");
  // The user still has permission to delete their device document before sign-out.
  await Promise.race([
    disablePush().catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]);
  await signOut(auth);
}

const messages: Record<string, string> = {
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Allow pop-ups for this site to sign in with Google.",
  "auth/email-already-in-use": "Try signing in or resetting your password for this email.",
  "auth/weak-password": "Choose a stronger password with letters, numbers and symbols.",
  "auth/invalid-credential": "Check your email and password and try again.",
  "auth/network-request-failed": "Check your connection or continue as a guest offline.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/operation-not-allowed": "This sign-in method is unavailable. Try another option.",
  "auth/unauthorized-domain": "Google sign-in is unavailable on this domain.",
};

export function authMessage(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  return messages[code ?? ""] ?? "We couldn't complete your request. Please try again.";
}
