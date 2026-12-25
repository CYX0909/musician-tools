import { useEffect, useRef, useState } from "react";
import { signOut } from "firebase/auth";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import MobileBottomBar from "./components/MobileBottomBar";
import ProtectedRoute from "./components/ProtectedRoute";
import DocScoreEditor from "./components/editor/DocScoreEditor";
import NotesSection from "./components/editor/NotesSection";
import ScoreHeader from "./components/editor/ScoreHeader";
import StatusToast from "./components/StatusToast";
import { useAuth } from "./contexts/AuthContext";
import { useLocalAutosave } from "./hooks/useLocalAutosave";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import MyScoresPage from "./pages/MyScoresPage";
import OfficialLibraryPage from "./pages/OfficialLibraryPage";
import PublicSongPage from "./pages/PublicSongPage";
import RegisterPage from "./pages/RegisterPage";
import { copyGoogleDocsHtml } from "./services/exportHtmlService";
import { downloadScoreJson } from "./services/fileDownloadService";
import { auth } from "./services/firebase";
import {
  requestDriveAccessToken,
  saveOfficialScoreToDrive,
  savePersonalScoreToDrive
} from "./services/googleDriveService";
import { upsertOfficialScoreIndex } from "./services/officialLibraryService";
import { createPlainTextExport } from "./utils/plainTextExport";
import { createEmptyRow, createEmptyScore } from "./utils/scoreFactory";

function App() {
  const [score, setScore] = useLocalAutosave(createEmptyScore);
  const [driveAccessToken, setDriveAccessToken] = useState("");
  const [toast, setToast] = useState(null);
  const { currentUser, loading, role, status } = useAuth();
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const toastTimeoutRef = useRef(null);

  function showToast({ type = "info", message }) {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }

    setToast({ type, message });

    toastTimeoutRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimeoutRef.current = null;
    }, 2400);
  }

  function handleScoreFieldChange(field, value) {
    setScore((currentScore) => ({
      ...currentScore,
      [field]: value,
      updatedAt: new Date().toISOString()
    }));
  }

  function updateRow(rowId, updater) {
    setScore((currentScore) => ({
      ...currentScore,
      rows: currentScore.rows.map((row) =>
        row.id === rowId ? updater(row) : row
      ),
      updatedAt: new Date().toISOString()
    }));
  }

  function handleRowSectionChange(rowId, value) {
    updateRow(rowId, (row) => ({
      ...row,
      section: value
    }));
  }

  function handleRowCellChange(rowId, cellIndex, value) {
    updateRow(rowId, (row) => ({
      ...row,
      cells: row.cells.map((cell, index) =>
        index === cellIndex ? value : cell
      )
    }));
  }

  function handleRowHeightChange(rowId, height) {
    updateRow(rowId, (row) => ({
      ...row,
      height
    }));
  }

  function handleNotesChange(value) {
    setScore((currentScore) => ({
      ...currentScore,
      notes: value,
      updatedAt: new Date().toISOString()
    }));
  }

  function handleAddRow() {
    setScore((currentScore) => ({
      ...currentScore,
      rows: [...currentScore.rows, createEmptyRow()],
      updatedAt: new Date().toISOString()
    }));
    showToast({ type: "success", message: "已新增行" });
  }

  function handleDeleteRow(rowId) {
    if (score.rows.length <= 1) {
      showToast({ type: "error", message: "至少需要保留一行" });
      return;
    }

    setScore((currentScore) => {
      return {
        ...currentScore,
        rows: currentScore.rows.filter((row) => row.id !== rowId),
        updatedAt: new Date().toISOString()
      };
    });
    showToast({ type: "success", message: "已刪除行" });
  }

  function handleMoveRow(rowId, direction) {
    setScore((currentScore) => {
      const currentIndex = currentScore.rows.findIndex((row) => row.id === rowId);
      const nextIndex = currentIndex + direction;

      if (
        currentIndex === -1 ||
        nextIndex < 0 ||
        nextIndex >= currentScore.rows.length
      ) {
        return currentScore;
      }

      const nextRows = [...currentScore.rows];
      const movingRow = nextRows[currentIndex];
      nextRows[currentIndex] = nextRows[nextIndex];
      nextRows[nextIndex] = movingRow;

      return {
        ...currentScore,
        rows: nextRows,
        updatedAt: new Date().toISOString()
      };
    });
  }

  function handleDownloadJson() {
    downloadScoreJson(score);
    showToast({ type: "success", message: "已下載 JSON" });
  }

  function handleCreateNewScore() {
    const shouldCreate = window.confirm(
      "確定要建立新譜嗎？目前內容會被清空。"
    );

    if (!shouldCreate) {
      return;
    }

    setScore(createEmptyScore());
    showToast({ type: "success", message: "已建立新譜" });
  }

  async function handleCopyPlainText() {
    try {
      await navigator.clipboard.writeText(createPlainTextExport(score));
      showToast({ type: "success", message: "已複製純文字" });
    } catch (error) {
      console.error("Failed to copy plain text.", error);
      showToast({ type: "error", message: "複製失敗" });
    }
  }

  async function handleCopyGoogleDocs() {
    try {
      await copyGoogleDocsHtml(score);
      showToast({ type: "success", message: "已複製 Google Docs 格式" });
    } catch (error) {
      console.error("Failed to copy Google Docs HTML.", error);

      try {
        await navigator.clipboard.writeText(createPlainTextExport(score));
        showToast({ type: "success", message: "已複製 Google Docs 格式" });
      } catch (fallbackError) {
        console.error("Failed to copy fallback plain text.", fallbackError);
        showToast({ type: "error", message: "複製失敗" });
      }
    }
  }

  function handlePrint() {
    window.print();
  }

  useEffect(() => {
    function handleKeyboardShortcut(event) {
      const isModifierPressed = event.metaKey || event.ctrlKey;

      if (!isModifierPressed) {
        return;
      }

      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        showToast({ type: "success", message: "已儲存在本機" });
        return;
      }

      if (event.shiftKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        handleCopyGoogleDocs();
      }
    }

    window.addEventListener("keydown", handleKeyboardShortcut);

    return () => {
      window.removeEventListener("keydown", handleKeyboardShortcut);
    };
  }, [score]);

  function isValidImportedScore(value) {
    return (
      value &&
      typeof value === "object" &&
      Array.isArray(value.rows) &&
      value.rows.every((row) => row && Array.isArray(row.cells))
    );
  }

  function handleImportButtonClick() {
    fileInputRef.current?.click();
  }

  function handleImportJson(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsedScore = JSON.parse(String(reader.result));

        if (!isValidImportedScore(parsedScore)) {
          showToast({ type: "error", message: "檔案格式錯誤" });
          return;
        }

        setScore({
          ...parsedScore,
          updatedAt: new Date().toISOString()
        });
        showToast({ type: "success", message: "已匯入樂譜" });
      } catch (error) {
        console.error("Failed to import score JSON.", error);
        showToast({ type: "error", message: "檔案格式錯誤" });
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      showToast({ type: "error", message: "檔案格式錯誤" });
      event.target.value = "";
    };

    reader.readAsText(file);
  }

  async function handleLogout() {
    if (!auth) {
      showToast({ type: "error", message: "Firebase 尚未設定" });
      return;
    }

    try {
      await signOut(auth);
      showToast({ type: "success", message: "已登出" });
      navigate("/");
    } catch (error) {
      console.error("Failed to logout.", error);
      showToast({ type: "error", message: "登出失敗" });
    }
  }

  async function handleConnectDrive() {
    if (!currentUser) {
      showToast({ type: "error", message: "請先登入" });
      return "";
    }

    try {
      const accessToken = await requestDriveAccessToken();
      setDriveAccessToken(accessToken);
      showToast({ type: "success", message: "已連接 Google Drive" });
      return accessToken;
    } catch (error) {
      console.error("Failed to connect Google Drive.", error);
      showToast({ type: "error", message: "Google Drive 連接失敗" });
      return "";
    }
  }

  async function ensureDriveAccessToken() {
    if (driveAccessToken) {
      return driveAccessToken;
    }

    return handleConnectDrive();
  }

  async function handleSaveToPersonalDrive() {
    if (!currentUser) {
      showToast({ type: "error", message: "請先登入" });
      return;
    }

    const accessToken = await ensureDriveAccessToken();

    if (!accessToken) {
      return;
    }

    try {
      const result = await savePersonalScoreToDrive(accessToken, score, currentUser);
      setScore(result.score);
      showToast({ type: "success", message: "已儲存到 Google Drive" });
    } catch (error) {
      console.error("Failed to save score to Google Drive.", error);
      showToast({ type: "error", message: "Google Drive 儲存失敗" });
    }
  }

  async function handleSaveToOfficialLibrary() {
    if (!currentUser) {
      showToast({ type: "error", message: "請先登入" });
      return;
    }

    if (role !== "admin" && role !== "official") {
      showToast({ type: "error", message: "沒有官方樂譜權限" });
      return;
    }

    const accessToken = await ensureDriveAccessToken();

    if (!accessToken) {
      return;
    }

    try {
      const result = await saveOfficialScoreToDrive(accessToken, score, currentUser);
      await upsertOfficialScoreIndex(result.score, result.driveFileId);
      setScore(result.score);
      showToast({ type: "success", message: "已儲存到官方樂譜庫" });
    } catch (error) {
      console.error("Failed to save score to official library.", error);
      showToast({ type: "error", message: "官方樂譜儲存失敗" });
    }
  }

  function handleOpenDriveScore(nextScore) {
    setScore(nextScore);
    navigate("/");
    showToast({ type: "success", message: "已開啟樂譜" });
  }

  // Keep this as a JSX element, not a nested component: a component defined
  // inside App gets a new identity on every render, which remounts the editor
  // and drops input focus after each keystroke.
  const editorPage = (
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8 sm:px-6 md:pb-8 lg:px-8">
        <section className="app-hero rounded-lg border border-gold/20 bg-panelBlack p-6 shadow-2xl shadow-black/30 sm:p-8">
          <p className="text-sm font-semibold uppercase text-gold">
            Musician Tools
          </p>
          <h1 className="mt-4 text-3xl font-bold text-softWhite sm:text-5xl">
            Black Gold Chord Sheet Editor
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-mutedGray">
            不跑版、不刺眼、隨手就能寫譜。
          </p>
        </section>

        <div className="score-header-editor mt-6">
          <ScoreHeader onFieldChange={handleScoreFieldChange} score={score} />
        </div>

        <div className="mt-6">
          <DocScoreEditor
            onAddRow={handleAddRow}
            onCellChange={handleRowCellChange}
            onDeleteRow={handleDeleteRow}
            onHeightChange={handleRowHeightChange}
            onMoveRow={handleMoveRow}
            onSectionChange={handleRowSectionChange}
            score={score}
          />
        </div>

        <div className="notes-editor mt-6">
          <NotesSection notes={score.notes} onNotesChange={handleNotesChange} />
        </div>
      </main>
  );

  return (
    <div className="min-h-screen bg-deepBlack text-softWhite">
      <StatusToast toast={toast} />
      <MobileBottomBar
        onAddRow={handleAddRow}
        onCopyPlainText={handleCopyPlainText}
        onCreateNewScore={handleCreateNewScore}
        onDownloadJson={handleDownloadJson}
      />

      <nav className="border-b border-gold/20 bg-panelBlack/95">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Link className="text-lg font-bold text-gold" to="/">
              Musician Tools
            </Link>
            <p className="text-xs text-mutedGray">Black Gold Chord Sheet Editor</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              accept=".json,.musician.json,application/json"
              className="hidden"
              onChange={handleImportJson}
              ref={fileInputRef}
              type="file"
            />
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
              onClick={handleCreateNewScore}
              type="button"
            >
              新譜
            </button>
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
              onClick={handleCopyPlainText}
              type="button"
            >
              複製純文字
            </button>
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
              onClick={handleCopyGoogleDocs}
              type="button"
            >
              複製 Google Docs
            </button>
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
              onClick={handleImportButtonClick}
              type="button"
            >
              匯入 JSON
            </button>
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
              onClick={handleDownloadJson}
              type="button"
            >
              下載 JSON
            </button>
            <button
              className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
              onClick={handlePrint}
              type="button"
            >
              列印
            </button>
            {currentUser ? (
              <>
                <Link
                  className="flex min-h-10 items-center rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                  to="/my-scores"
                >
                  我的樂譜
                </Link>
                <button
                  className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
                  onClick={handleConnectDrive}
                  type="button"
                >
                  {driveAccessToken ? "Drive 已連接" : "連接 Google Drive"}
                </button>
                <button
                  className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
                  onClick={handleSaveToPersonalDrive}
                  type="button"
                >
                  儲存到 Drive
                </button>
                {role === "admin" || role === "official" ? (
                  <>
                    <Link
                      className="flex min-h-10 items-center rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                      to="/official-library"
                    >
                      官方譜庫
                    </Link>
                    <button
                      className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
                      onClick={handleSaveToOfficialLibrary}
                      type="button"
                    >
                      儲存官方譜
                    </button>
                  </>
                ) : null}
                {role === "admin" ? (
                  <Link
                    className="flex min-h-10 items-center rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                    to="/admin"
                  >
                    管理員
                  </Link>
                ) : null}
                <span className="flex min-h-10 items-center text-sm text-mutedGray">
                  {currentUser.email}
                </span>
                <span className="flex min-h-10 items-center rounded-md border border-gold/20 px-3 py-2 text-xs font-bold text-mutedGray">
                  {role || "no-role"} / {status || "no-status"}
                </span>
                <button
                  className="min-h-10 rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack focus:outline-none focus:ring-2 focus:ring-gold/40"
                  onClick={handleLogout}
                  type="button"
                >
                  登出
                </button>
              </>
            ) : (
              !loading && (
                <>
                  <Link
                    className="flex min-h-10 items-center rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                    to="/login"
                  >
                    登入
                  </Link>
                  <Link
                    className="flex min-h-10 items-center rounded-md border border-gold/70 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold hover:text-deepBlack"
                    to="/register"
                  >
                    註冊
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      </nav>

      <Routes>
        <Route element={editorPage} path="/" />
        <Route element={<PublicSongPage />} path="/songs/:songId" />
        <Route element={<LoginPage showToast={showToast} />} path="/login" />
        <Route element={<RegisterPage showToast={showToast} />} path="/register" />
        <Route
          element={
            <ProtectedRoute>
              <MyScoresPage
                accessToken={driveAccessToken}
                onConnectDrive={handleConnectDrive}
                onOpenScore={handleOpenDriveScore}
                showToast={showToast}
              />
            </ProtectedRoute>
          }
          path="/my-scores"
        />
        <Route
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminPage showToast={showToast} />
            </ProtectedRoute>
          }
          path="/admin"
        />
        <Route
          element={
            <ProtectedRoute allowedRoles={["admin", "official"]}>
              <OfficialLibraryPage
                accessToken={driveAccessToken}
                onConnectDrive={handleConnectDrive}
                onOpenScore={handleOpenDriveScore}
                showToast={showToast}
              />
            </ProtectedRoute>
          }
          path="/official-library"
        />
      </Routes>
    </div>
  );
}

export default App;
