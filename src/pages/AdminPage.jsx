import { useEffect, useState } from "react";
import { collection, doc, getDocs, orderBy, query, updateDoc } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { db, isFirebaseConfigured } from "../services/firebase";

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return String(value);
}

function AdminPage({ showToast }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUid, setUpdatingUid] = useState("");
  const { currentUser, refreshUserProfile } = useAuth();

  async function loadUsers() {
    if (!isFirebaseConfigured || !db) {
      setError("Firebase 尚未設定");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const usersQuery = query(collection(db, "users"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(usersQuery);
      setUsers(snapshot.docs.map((userDoc) => ({ id: userDoc.id, ...userDoc.data() })));
    } catch (loadError) {
      console.error("Failed to load users.", loadError);
      setError("使用者列表讀取失敗");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function updateUserField(uid, field, value) {
    if (!db) {
      showToast({ type: "error", message: "Firebase 尚未設定" });
      return;
    }

    if (uid === currentUser?.uid && field === "role") {
      showToast({ type: "error", message: "不可修改自己的角色" });
      return;
    }

    setUpdatingUid(uid);

    try {
      const updatedAt = new Date().toISOString();
      await updateDoc(doc(db, "users", uid), {
        [field]: value,
        updatedAt
      });
      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.uid === uid ? { ...user, [field]: value, updatedAt } : user
        )
      );

      if (uid === currentUser?.uid) {
        await refreshUserProfile();
      }

      showToast({ type: "success", message: "已更新使用者" });
    } catch (updateError) {
      console.error("Failed to update user.", updateError);
      showToast({ type: "error", message: "更新失敗" });
    } finally {
      setUpdatingUid("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 text-softWhite sm:px-6 lg:px-8">
      <section className="rounded-lg border border-gold/20 bg-panelBlack p-6 shadow-2xl shadow-black/30">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-gold">Admin</p>
            <h1 className="mt-2 text-3xl font-bold text-softWhite">使用者管理</h1>
          </div>
          <button
            className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
            onClick={loadUsers}
            type="button"
          >
            重新整理
          </button>
        </div>

        {loading ? <p className="mt-6 text-mutedGray">載入中...</p> : null}
        {error ? <p className="mt-6 text-danger">{error}</p> : null}

        {!loading && !error ? (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-[920px] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gold/20 text-mutedGray">
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Display Name</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Created</th>
                  <th className="px-3 py-3">Updated</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr className="border-b border-gold/10" key={user.uid || user.id}>
                    <td className="px-3 py-3 text-softWhite">{user.email || "-"}</td>
                    <td className="px-3 py-3 text-mutedGray">{user.displayName || "-"}</td>
                    <td className="px-3 py-3">
                      <select
                        className="rounded-md border border-gold/20 bg-deepBlack px-3 py-2 text-softWhite"
                        disabled={updatingUid === user.uid || user.uid === currentUser?.uid}
                        onChange={(event) =>
                          updateUserField(user.uid, "role", event.target.value)
                        }
                        value={user.role || "normal"}
                      >
                        <option value="normal">normal</option>
                        <option value="official">official</option>
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        className="rounded-md border border-gold/20 bg-deepBlack px-3 py-2 text-softWhite"
                        disabled={updatingUid === user.uid}
                        onChange={(event) =>
                          updateUserField(user.uid, "status", event.target.value)
                        }
                        value={user.status || "active"}
                      >
                        <option value="active">active</option>
                        <option value="disabled">disabled</option>
                      </select>
                    </td>
                    <td className="px-3 py-3 text-mutedGray">{formatDate(user.createdAt)}</td>
                    <td className="px-3 py-3 text-mutedGray">{formatDate(user.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default AdminPage;
