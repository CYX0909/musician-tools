import { useEffect, useState } from "react";
import {
  deleteOfficialScoreFile,
  listOfficialScoresFromDrive,
  updateOfficialScoreFile
} from "../services/googleDriveService";
import {
  deleteOfficialScoreIndex,
  upsertOfficialScoreIndex
} from "../services/officialLibraryService";

function OfficialLibraryPage({
  accessToken,
  onConnectDrive,
  onOpenScore,
  showToast
}) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function loadScores(token = accessToken) {
    if (!token) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const nextScores = await listOfficialScoresFromDrive(token);
      setScores(nextScores);
    } catch (loadError) {
      console.error("Failed to load official scores.", loadError);
      setError("官方樂譜讀取失敗");
      showToast({ type: "error", message: "官方樂譜讀取失敗" });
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

  async function handleToggleLineSearch(item) {
    if (!accessToken) {
      showToast({ type: "error", message: "請先連接 Google Drive" });
      return;
    }

    const nextScore = {
      ...item.score,
      lineSearchEnabled: !item.score.lineSearchEnabled,
      updatedAt: new Date().toISOString()
    };

    setUpdatingId(item.driveFileId);

    try {
      await updateOfficialScoreFile(accessToken, item.driveFileId, nextScore);
      await upsertOfficialScoreIndex(nextScore, item.driveFileId);
      setScores((currentScores) =>
        currentScores.map((currentItem) =>
          currentItem.driveFileId === item.driveFileId
            ? { ...currentItem, score: nextScore }
            : currentItem
        )
      );
      showToast({ type: "success", message: "已更新 LINE 查詢設定" });
    } catch (toggleError) {
      console.error("Failed to update lineSearchEnabled.", toggleError);
      showToast({ type: "error", message: "更新失敗" });
    } finally {
      setUpdatingId("");
    }
  }

  async function handleDeleteOfficialScore(item) {
    if (!accessToken) {
      showToast({ type: "error", message: "請先連接 Google Drive" });
      return;
    }

    const shouldDelete = window.confirm("確定要刪除這首官方樂譜嗎？");

    if (!shouldDelete) {
      return;
    }

    setUpdatingId(item.driveFileId);

    try {
      await deleteOfficialScoreFile(accessToken, item.driveFileId);
      await deleteOfficialScoreIndex(item.score.songId);
      setScores((currentScores) =>
        currentScores.filter(
          (currentItem) => currentItem.driveFileId !== item.driveFileId
        )
      );
      showToast({ type: "success", message: "已刪除官方樂譜" });
    } catch (deleteError) {
      console.error("Failed to delete official score.", deleteError);
      showToast({ type: "error", message: "刪除失敗" });
    } finally {
      setUpdatingId("");
    }
  }

  useEffect(() => {
    if (accessToken) {
      loadScores(accessToken);
    }
  }, [accessToken]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 text-softWhite sm:px-6 lg:px-8">
      <section className="rounded-lg border border-gold/20 bg-panelBlack p-6 shadow-2xl shadow-black/30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-gold">
              Official Library
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gold">官方樂譜庫</h1>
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
            admin / official 使用者需要連接 Google Drive 才能管理官方樂譜庫。
          </p>
        ) : null}

        {loading ? <p className="mt-6 text-mutedGray">讀取中...</p> : null}
        {error ? <p className="mt-6 text-danger">{error}</p> : null}

        {accessToken && !loading && !error ? (
          <div className="mt-6 overflow-x-auto">
            {scores.length === 0 ? (
              <p className="text-mutedGray">目前沒有官方樂譜。</p>
            ) : (
              <table className="min-w-[960px] w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/20 text-mutedGray">
                    <th className="px-3 py-3">歌名</th>
                    <th className="px-3 py-3">Artist</th>
                    <th className="px-3 py-3">Key</th>
                    <th className="px-3 py-3">Tags</th>
                    <th className="px-3 py-3">LINE</th>
                    <th className="px-3 py-3">更新時間</th>
                    <th className="px-3 py-3">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {scores.map((item) => (
                    <tr className="border-b border-gold/10" key={item.driveFileId}>
                      <td className="px-3 py-3 text-softWhite">
                        {item.score.title || "未命名歌曲"}
                      </td>
                      <td className="px-3 py-3 text-mutedGray">
                        {item.score.artist || "-"}
                      </td>
                      <td className="px-3 py-3 text-mutedGray">
                        {item.score.keyInfo || "Key: C"}
                      </td>
                      <td className="px-3 py-3 text-mutedGray">
                        {Array.isArray(item.score.tags)
                          ? item.score.tags.join(", ")
                          : "-"}
                      </td>
                      <td className="px-3 py-3">
                        <label className="inline-flex items-center gap-2 text-mutedGray">
                          <input
                            checked={Boolean(item.score.lineSearchEnabled)}
                            disabled={updatingId === item.driveFileId}
                            onChange={() => handleToggleLineSearch(item)}
                            type="checkbox"
                          />
                          可查詢
                        </label>
                      </td>
                      <td className="px-3 py-3 text-mutedGray">
                        {item.score.updatedAt || item.modifiedTime || "-"}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          <button
                            className="rounded-md border border-gold/70 px-3 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                            onClick={() => onOpenScore(item.score)}
                            type="button"
                          >
                            編輯
                          </button>
                          <button
                            className="rounded-md border border-danger px-3 py-2 text-sm font-bold text-danger transition hover:bg-danger hover:text-white"
                            disabled={updatingId === item.driveFileId}
                            onClick={() => handleDeleteOfficialScore(item)}
                            type="button"
                          >
                            刪除
                          </button>
                        </div>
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

export default OfficialLibraryPage;
