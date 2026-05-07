import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";
import { motion } from "motion/react";
import { Mail, Lock, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }
    setLoading(true);
    setError("");
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (err) {
      console.error("Signup error:", err.code, err.message);
      switch (err.code) {
        case "auth/operation-not-allowed":
          setError(
            "Email/Password registration is not enabled in your Firebase Console. Please enable it in the Authentication > Sign-in method tab.",
          );
          break;
        case "auth/email-already-in-use":
          setError("This email is already registered. Please login instead.");
          break;
        case "auth/invalid-email":
          setError("The email address is invalid.");
          break;
        case "auth/weak-password":
          setError(
            "The password is too weak. Please use at least 6 characters.",
          );
          break;
        default:
          setError(err.message || "Failed to create account");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0e11] p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#1e2329] rounded-2xl p-8 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-[#fcd535] rounded-xl flex items-center justify-center text-black font-bold text-2xl mb-4">
            C
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-[#707a8a] text-sm mt-1">
            Join CryptoDash and start trading
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-6 flex items-center gap-2 text-sm">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[#eaecef]">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#707a8a]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0b0e11] border border-[#474d57] rounded-lg h-12 pl-11 pr-4 focus:border-[#fcd535] outline-none transition-colors"
                placeholder="Enter email"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 text-[#eaecef]">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#707a8a]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0b0e11] border border-[#474d57] rounded-lg h-12 pl-11 pr-4 focus:border-[#fcd535] outline-none transition-colors"
                placeholder="Enter password"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 text-[#eaecef]">
              Confirm Password
            </label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#707a8a]" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#0b0e11] border border-[#474d57] rounded-lg h-12 pl-11 pr-4 focus:border-[#fcd535] outline-none transition-colors"
                placeholder="Confirm password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#fcd535] text-black font-bold h-12 rounded-lg flex items-center justify-center gap-2 hover:bg-[#e6c229] transition-colors disabled:opacity-50 mt-4"
          >
            {loading ? (
              "Creating Account..."
            ) : (
              <>
                Create Account
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-[#707a8a]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#fcd535] hover:underline font-medium"
          >
            Log In
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
