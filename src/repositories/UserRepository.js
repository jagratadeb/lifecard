import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

import { db } from "../firebase/firebaseClient";

export async function createUserDoc(uid, consentVersion) {
  const userRef = doc(db, "users", uid);

  await setDoc(userRef, {
    consentVersion: consentVersion,
    createdAt: serverTimestamp(),
    consentAt: serverTimestamp(),
  });
}

export async function getUserDoc(uid) {
  const userRef = doc(db, "users", uid);

  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return snapshot.data();
  }

  return null;
}
