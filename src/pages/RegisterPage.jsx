import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { auth, db, isFirebaseConfigured } from "../services/firebase";

function RegisterPage({ showToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { refreshUserProfile } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isFirebaseConfigured || !auth || !db) {
      showToast({ type: "error", message: "Firebase 尚未設定" });
      return;
    }

    setSubmitting(true);

    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const now = new Date().toISOString();

      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid,
        email: credential.user.email,
        displayName: "",
        role: "normal",
        status: "active",
        createdAt: now,
        updatedAt: now
      });

      await refreshUserProfile(credential.user);
      showToast({ type: "success", message: "已註冊" });
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Failed to register.", error);
      showToast({ type: "error", message: "註冊失敗" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 text-softWhite">
      <section className="rounded-lg border border-gold/20 bg-panelBlack p-6 shadow-2xl shadow-black/30">
        <h1 className="text-2xl font-bold text-gold">註冊</h1>
        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-mutedGray">Email</span>
            <input
              className="min-h-11 rounded-md border border-gold/20 bg-deepBlack px-3 py-2 text-softWhite outline-none focus:border-gold"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-mutedGray">Password</span>
            <input
              className="min-h-11 rounded-md border border-gold/20 bg-deepBlack px-3 py-2 text-softWhite outline-none focus:border-gold"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button
            className="min-h-11 rounded-md bg-gold px-4 py-2 font-bold text-deepBlack disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "註冊中..." : "註冊"}
          </button>
        </form>
        <p className="mt-4 text-sm text-mutedGray">
          已有帳號？{" "}
          <Link className="font-bold text-gold" to="/login">
            登入
          </Link>
        </p>
      </section>
    </main>
  );
}

export default RegisterPage;
