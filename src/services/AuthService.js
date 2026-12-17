import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "../firebase/firebaseClient";

import { createUserDoc, getUserDoc } from "../repositories/UserRepository";

function validatePassword(password) {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

  if (!passwordRegex.test(password)) {
    throw new Error(
      "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
    );
  }
}

function friendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already exists with this email address.";

    case "auth/weak-password":
      return "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character.";

    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email or password is incorrect.";

    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Please allow popups and try again.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was canceled before completion.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    default:
      return "Something went wrong. Please try again.";
  }
}

export function observeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function register(email, password, consent) {
  validatePassword(password);

  if (consent !== true) {
    throw new Error("You must accept the privacy consent.");
  }

  let result;

  try {
    result = await createUserWithEmailAndPassword(auth, email, password);
  } catch (error) {
    throw new Error(friendlyError(error), { cause: error });
  }

  try {
    await createUserDoc(result.user.uid, "v1.0");
  } catch (error) {
    throw new Error(
      "Account created, but consent could not be saved. Please complete consent before continuing.",
      { cause: error },
    );
  }

  return result;
}

export async function checkUserDocument(uid) {
  const userDoc = await getUserDoc(uid);
  return userDoc !== null;
}

export async function saveUserConsent(uid) {
  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.uid !== uid) {
    throw new Error("Authentication required.");
  }

  const existingDoc = await getUserDoc(uid);

  if (existingDoc !== null) {
    return;
  }

  if (auth.currentUser?.uid !== uid) {
    throw new Error("Authentication changed.");
  }

  await createUserDoc(uid, "v1.0");
}

export async function login(email, password) {
  try {
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    throw new Error(friendlyError(error), { cause: error });
  }
}

export async function logout() {
  try {
    return await signOut(auth);
  } catch (error) {
    throw new Error(friendlyError(error), { cause: error });
  }
}

export async function resetPassword(email) {
  try {
    return await sendPasswordResetEmail(auth, email);
  } catch (error) {
    throw new Error(friendlyError(error), { cause: error });
  }
}

export const loginWithGoogle = async () => {
  try {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  } catch (error) {
    throw new Error(friendlyError(error), { cause: error });
  }
};
