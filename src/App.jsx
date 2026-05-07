import React, { createContext, useContext, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./lib/firebase";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Trade from "./pages/Trade.jsx";
import Wallet from "./pages/Wallet.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Header from "./components/layout/Header.jsx";
import { motion, AnimatePresence } from "motion/react";

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid, email) => {
    const path = `users/${uid}`;
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      } else {
        // Create profile if it doesn't exist (e.g. first login)
        const newProfile = {
          uid,
          email: email || "",
          usdtBalance: 10000, // Starting demo balance
          createdAt: new Date().toISOString(),
        };
        await setDoc(docRef, newProfile);
        setProfile(newProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await fetchProfile(u.uid, u.email);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0b0e11] text-[#eaecef]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="h-10 w-10 border-4 border-[#fcd535] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        refreshProfile: () =>
          user ? fetchProfile(user.uid) : Promise.resolve(),
      }}
    >
      <BrowserRouter>
        <div className="min-h-screen bg-[#0b0e11] text-[#eaecef]">
          <Routes>
            <Route
              path="/login"
              element={!user ? <Login /> : <Navigate to="/" />}
            />
            <Route
              path="/signup"
              element={!user ? <Signup /> : <Navigate to="/" />}
            />

            <Route
              path="/*"
              element={
                user ? (
                  <div className="flex min-h-screen">
                    <Sidebar />
                    <div className="flex-1 flex flex-col h-screen overflow-hidden">
                      <Header />
                      <main className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
                        <AnimatePresence mode="wait">
                          <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/trade/:pair" element={<Trade />} />
                            <Route path="/wallet" element={<Wallet />} />
                            <Route path="*" element={<Navigate to="/" />} />
                          </Routes>
                        </AnimatePresence>
                      </main>
                    </div>
                  </div>
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}
