import { useEffect, useState } from "react";
import { listPersonalScoresFromDrive } from "../services/googleDriveService";

function MyScoresPage({ accessToken, onConnectDrive, onOpenScore, showToast }) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadScores(token = accessToken) {
    if (!token) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const nextScores = await listPersonalScoresFromDrive(token);
      setScores(nextScores);
    } catch (loadError) {
      console.error("Failed to load personal scores.", loadError);
      setError("Google Drive 樂譜讀取失敗");
      showToast({ type: "error", message: "Google Drive 樂譜讀取失敗" });
    } finally {
      setLoading(false);
    }
  }

  async function handleConnectAndLoad() {
    const token = await onConnectDrive();

    if (token) {
      await loadScores(token);
    }
  }

  useEffect(() => {
    if (accessToken) {
      loadScores(accessToken);
    }
  }, [accessToken]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 text-softWhite">
      <section className="rounded-lg border border-gold/20 bg-panelBlack p-6 shadow-2xl shadow-black/30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-gold">
              Personal Drive
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gold">我的樂譜</h1>
          </div>
          {accessToken ? (
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
              onClick={() => loadScores(accessToken)}
              type="button"
            >
              重新整理
            </button>
          ) : (
            <button
              className="min-h-10 rounded-md border border-gold bg-gold px-4 py-2 text-sm font-bold text-deepBlack transition hover:bg-softWhite"
              onClick={handleConnectAndLoad}
              type="button"
            >
              連接 Google Drive
            </button>
          )}
        </div>

        {!accessToken ? (
          <p className="mt-6 text-mutedGray">
            登入後連接 Google Drive，即可讀取自己的 Musician Tools 樂譜。
          </p>
        ) : null}

        {loading ? <p className="mt-6 text-mutedGray">讀取中...</p> : null}
        {error ? <p className="mt-6 text-danger">{error}</p> : null}

        {accessToken && !loading && !error ? (
          <div className="mt-6 overflow-x-auto">
            {scores.length === 0 ? (
              <p className="text-mutedGray">目前沒有 Google Drive 樂譜。</p>
            ) : (
              <table className="min-w-[720px] w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/20 text-mutedGray">
                    <th className="px-3 py-3">歌名</th>
                    <th className="px-3 py-3">Key</th>
                    <th className="px-3 py-3">更新時間</th>
                    <th className="px-3 py-3">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {scores.map(({ driveFileId, modifiedTime, score }) => (
                    <tr className="border-b border-gold/10" key={driveFileId}>
                      <td className="px-3 py-3 text-softWhite">
                        {score.title || "未命名歌曲"}
                      </td>
                      <td className="px-3 py-3 text-mutedGray">
                        {score.keyInfo || "Key: C"}
                      </td>
                      <td className="px-3 py-3 text-mutedGray">
                        {score.updatedAt || modifiedTime || "-"}
                      </td>
                      <td className="px-3 py-3">
                        <button
                          className="rounded-md border border-gold/70 px-3 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                          onClick={() => onOpenScore(score)}
                          type="button"
                        >
                          開啟
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default MyScoresPage;
