import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";

import { auth } from "../firebase/firebaseClient";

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
      return "An account already exits with this email address.";

    case "auth/weak-password":
      return "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character.";

    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email or password is incorrect.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    default:
      return "Something went wrong. Please try again.";
  }
}

export async function register(email, password) {
  validatePassword(password);

  try {
    return await createUserWithEmailAndPassword(auth, email, password);
  } catch (error) {
    throw new Error(friendlyError(error), { cause: error });
  }
}

export async function login(email, password) {
  validatePassword(password);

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
