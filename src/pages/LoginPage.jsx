import { useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { auth, db, isFirebaseConfigured } from "../services/firebase";

function LoginPage({ showToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { refreshUserProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const redirectTo = location.state?.from?.pathname || "/";

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isFirebaseConfigured || !auth || !db) {
      showToast({ type: "error", message: "Firebase 尚未設定" });
      return;
    }

    setSubmitting(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const profileSnapshot = await getDoc(doc(db, "users", credential.user.uid));
      const profile = profileSnapshot.exists() ? profileSnapshot.data() : null;

      if (profile?.status === "disabled") {
        await signOut(auth);
        showToast({ type: "error", message: "此帳號已停用" });
        return;
      }

      await refreshUserProfile(credential.user);
      showToast({ type: "success", message: "已登入" });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      console.error("Failed to login.", error);
      showToast({ type: "error", message: "登入失敗" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 text-softWhite">
      <section className="rounded-lg border border-gold/20 bg-panelBlack p-6 shadow-2xl shadow-black/30">
        <h1 className="text-2xl font-bold text-gold">登入</h1>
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
            {submitting ? "登入中..." : "登入"}
          </button>
        </form>
        <p className="mt-4 text-sm text-mutedGray">
          還沒有帳號？{" "}
          <Link className="font-bold text-gold" to="/register">
            註冊
          </Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
