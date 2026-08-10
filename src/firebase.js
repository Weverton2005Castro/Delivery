import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getDatabase, ref, get, set, remove, onValue } from "firebase/database";

const rawDatabaseUrl =
  process.env.REACT_APP_FIREBASE_DATABASE_URL ||
  "https://delivery-64e17-default-rtdb.firebaseio.com";

const databaseURL = rawDatabaseUrl.replace(/\/+$/, "");

const firebaseConfig = {
  apiKey:
    process.env.REACT_APP_FIREBASE_API_KEY ||
    "AIzaSyCnzXC2yIm092wqBTgCL9WIrRv9iakWHyo",
  authDomain:
    process.env.REACT_APP_FIREBASE_AUTH_DOMAIN ||
    "delivery-64e17-default-rtdb.firebaseio.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "delivery-64e17",
  databaseURL,
  appId:
    process.env.REACT_APP_FIREBASE_APP_ID ||
    "1:702806085339:web:fa8c1b87443032757906fe",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const rtdb = getDatabase(app, databaseURL);

export async function ensureAnonymousAuth() {
  if (auth.currentUser) return auth.currentUser;

  try {
    const { user } = await signInAnonymously(auth);
    return user;
  } catch (error) {
    if (error?.code === "auth/admin-restricted-operation") {
      console.warn(
        "Auth anônima desativada no Firebase. Ative em Authentication > Sign-in method > Anonymous."
      );
      return null;
    }

    throw error;
  }
}

export async function loginAdmin(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Erro no login:", error);
    throw error;
  }
}

export async function logoutAdmin() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Erro no logout:", error);
    throw error;
  }
}

export async function checkIsAdmin(user) {
  if (!user) {
    return false;
  }

  try {
    const adminRef = ref(rtdb, `admins/${user.uid}`);
    const snapshot = await get(adminRef);
    return snapshot.exists();
  } catch (error) {
    console.error("Erro ao verificar admin:", error);
    return false;
  }
}

export async function setAsAdmin(user) {
  if (!user) {
    return false;
  }

  try {
    const adminRef = ref(rtdb, `admins/${user.uid}`);
    await set(adminRef, {
      email: user.email,
      uid: user.uid,
      createdAt: Date.now()
    });
    return true;
  } catch (error) {
    console.error("Erro ao configurar admin:", error);
    return false;
  }
}

export async function removeAdmin(uid) {
  if (!uid) {
    return false;
  }

  try {
    const adminRef = ref(rtdb, `admins/${uid}`);
    await remove(adminRef);
    return true;
  } catch (error) {
    console.error("Erro ao remover admin:", error);
    return false;
  }
}

export function subscribeAdmins(callback) {
  const adminsRef = ref(rtdb, 'admins');
  return onValue(adminsRef, (snapshot) => {
    const data = snapshot.val();
    const admins = data ? Object.entries(data).map(([uid, adminData]) => ({
      uid,
      email: adminData.email || 'Email não disponível',
      createdAt: adminData.createdAt
    })) : [];
    callback(admins);
  });
}

export function onAuthStateChange(callback) {
  return onAuthStateChanged(auth, callback);
}
