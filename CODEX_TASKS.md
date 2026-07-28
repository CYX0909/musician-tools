# Codex 開發任務切分：Musician Tools

## 總原則

請依照任務順序逐步開發 Musician Tools。

每一次任務只完成指定功能，不要順手加入其他功能。

每次完成後，請使用以下格式回報：

```txt
已完成 Task X：功能名稱

修改檔案：
- 檔案 1
- 檔案 2

完成內容：
- 項目 1
- 項目 2

測試方式：
- npm run dev
- 手動測試項目

注意事項：
- 若有 bug 或限制，請列出

完成後建議：
- 只提出建議，不要直接實作
```

---

# Phase 1：響應式網站 MVP

第一階段只做網站本體，不做登入、不做 Google Drive、不做 LINE Bot。

---

## Task 1：建立 Vite + React + Tailwind 專案

### 目標

建立 Musician Tools 的前端專案基礎。

### 請完成

1. 建立 Vite React 專案。
2. 安裝並設定 Tailwind CSS。
3. 清除預設範例內容。
4. 建立基本資料夾結構：

```txt
src/
├── App.jsx
├── main.jsx
├── components/
├── hooks/
├── services/
├── utils/
└── styles/
```

5. 頁面顯示：

```txt
Musician Tools
Black Gold Chord Sheet Editor
```

### 不要做

* 不要做編輯器。
* 不要做資料結構。
* 不要做 localStorage。
* 不要做登入。
* 不要做 Google Drive。

### 驗收標準

1. `npm install` 可正常安裝。
2. `npm run dev` 可正常啟動。
3. 頁面可顯示 Musician Tools 標題。
4. 沒有 console error。

---

## Task 2：建立黑金風格基礎 UI

### 目標

建立全站黑金風格。

### 請完成

1. 設定背景為 `#111111`。
2. 設定主要文字為 `#EEEEEE`。
3. 設定金色主色為 `#FFD700`。
4. 建立 Navbar。
5. 建立主內容容器。
6. 設定 Tailwind theme 色彩：

```js
deepBlack: "#111111"
panelBlack: "#1A1A1A"
gold: "#FFD700"
softWhite: "#EEEEEE"
mutedGray: "#888888"
danger: "#FF4D4D"
```

### 不要做

* 不要做輸入欄位。
* 不要做和弦 row。
* 不要做按鈕功能。
* 不要做手機底部工具列。

### 驗收標準

1. 頁面是黑金風格。
2. Navbar 顯示品牌名稱。
3. 桌機與手機版面不爆版。
4. 沒有 console error。

---

## Task 3：建立樂譜資料結構

### 目標

建立 score schema，並預留未來登入、官方譜庫、LINE 查譜所需欄位。

### 請完成

1. 建立 `src/utils/scoreFactory.js`。
2. 建立 `createEmptyScore()`。
3. 建立 `createEmptyRow()`。
4. 預設建立 4 行空白 row。
5. 在 `App.jsx` 建立 score state。
6. 暫時用 JSON preview 顯示目前 score。

### createEmptyScore 格式

```js
export function createEmptyScore() {
  const now = new Date().toISOString();

  return {
    schemaVersion: 1,
    appVersion: "1.0.0",

    songId: crypto.randomUUID(),
    title: "未命名歌曲",
    aliases: [],
    artist: "",
    tags: [],

    keyInfo: "Key: C",
    timeSignature: "4/4",
    tempo: "",
    notes: "",

    visibility: "private",
    libraryType: "personal",
    lineSearchEnabled: false,

    ownerUid: null,
    ownerEmail: "",

    officialLibrary: {
      enabled: false,
      publishedByUid: "",
      publishedByEmail: "",
      publishedAt: null
    },

    createdAt: now,
    updatedAt: now,

    rows: [
      createEmptyRow(),
      createEmptyRow(),
      createEmptyRow(),
      createEmptyRow()
    ]
  };
}

export function createEmptyRow() {
  return {
    id: crypto.randomUUID(),
    type: "grid",
    section: "",
    cells: ["", "", "", ""],
    height: 1.1,
    align: "left"
  };
}
```

### 不要做

* 不要做表單編輯。
* 不要做 localStorage。
* 不要做登入。
* 不要做 Google Drive。

### 驗收標準

1. 頁面可看到 score JSON。
2. 預設有 4 行 rows。
3. 每行有 4 個 cells。
4. 有 `songId`。
5. 有 `visibility`、`libraryType`、`lineSearchEnabled`。
6. 有 `ownerUid`、`ownerEmail`。
7. 沒有 console error。

---

## Task 4：建立 Score Header 編輯區

### 目標

讓使用者可以編輯樂譜基本資訊。

### 請完成

1. 建立 `components/editor/ScoreHeader.jsx`。
2. 可編輯：

   * title
   * artist
   * keyInfo
   * timeSignature
   * tempo
3. 輸入時更新 score state。
4. 更新 `updatedAt`。
5. 保持黑金風格。

### 不要做

* 不要做 aliases。
* 不要做 tags。
* 不要做 visibility UI。
* 不要做 rows 編輯。
* 不要做 localStorage。

### 驗收標準

1. 可以修改歌名。
2. 可以修改 artist。
3. 可以修改 Key。
4. 可以修改拍號。
5. 可以修改 Tempo。
6. JSON preview 同步更新。
7. 沒有 console error。

---

## Task 5：建立 4 欄和弦 Row 編輯

### 目標

建立核心和弦輸入功能。

### 請完成

1. 建立 `components/editor/DocScoreEditor.jsx`。
2. 建立 `components/editor/ScoreRow.jsx`。
3. 每一 row 顯示：

   * section 輸入欄
   * 4 個 textarea
4. textarea 對應 `row.cells[index]`。
5. 輸入時更新 score state。
6. 更新 `updatedAt`。
7. row 高度根據 `row.height` 套用。

### 不要做

* 不要做新增行。
* 不要做刪除行。
* 不要做上下移動。
* 不要做拖曳高度。
* 不要做 localStorage。

### 驗收標準

1. 頁面顯示 4 行。
2. 每行有 4 個可輸入格子。
3. 可以輸入和弦。
4. 可以輸入 section。
5. JSON preview 同步更新。
6. 沒有 console error。

---

## Task 6：建立 Notes 備註區

### 目標

建立底部備註區。

### 請完成

1. 建立 `components/editor/NotesSection.jsx`。
2. 使用 textarea 編輯 `score.notes`。
3. 放在 rows 下方。
4. 更新 `updatedAt`。
5. 保持黑金風格。

### 不要做

* 不要做 localStorage。
* 不要做複製格式。
* 不要做列印。

### 驗收標準

1. 頁面底部有備註區。
2. 可以輸入備註。
3. JSON preview 同步更新。
4. 沒有 console error。

---

## Task 7：新增行功能

### 目標

讓使用者可以新增和弦 row。

### 請完成

1. 在 DocScoreEditor 底部加入「新增行」按鈕。
2. 點擊後在最後新增空白 row。
3. 新 row 使用 `createEmptyRow()`。
4. 更新 `updatedAt`。

### 不要做

* 不要做刪除行。
* 不要做上下移動。
* 不要做拖曳高度。
* 不要做 localStorage。

### 驗收標準

1. 點擊新增行後 rows 數量增加。
2. 新 row 有 4 個空 cells。
3. 新 row 有獨立 id。
4. JSON preview 同步更新。
5. 沒有 console error。

---

## Task 8：刪除單行功能

### 目標

讓使用者可以刪除指定 row。

### 請完成

1. 在每一 row 加入刪除按鈕。
2. 點擊後刪除該 row。
3. 如果只剩一行，不允許刪除。
4. 不允許刪除時先用文字或 alert 顯示：

```txt
至少需要保留一行
```

5. 更新 `updatedAt`。

### 不要做

* 不要做上下移動。
* 不要做 Toast。
* 不要做 localStorage。

### 驗收標準

1. 可以刪除指定 row。
2. 不會刪到 0 行。
3. 只剩 1 行時會提示。
4. JSON preview 同步更新。
5. 沒有 console error。

---

## Task 9：Row 上下移動功能

### 目標

讓使用者可以調整 row 順序。

### 請完成

1. 在每一 row 加入上移按鈕。
2. 在每一 row 加入下移按鈕。
3. 第一行不能上移。
4. 最後一行不能下移。
5. 更新 `updatedAt`。

### 不要做

* 不要做拖曳排序。
* 不要做拖曳高度。
* 不要做動畫。

### 驗收標準

1. 中間 row 可以上移。
2. 中間 row 可以下移。
3. 第一行上移按鈕 disabled。
4. 最後一行下移按鈕 disabled。
5. row 內容與 id 會一起移動。
6. 沒有 console error。

---

## Task 10：Toast 狀態提示

### 目標

建立統一提示系統。

### 請完成

1. 建立 `components/StatusToast.jsx`。
2. 支援：

   * success
   * error
   * info
3. App 中建立 `showToast({ type, message })`。
4. Toast 自動消失。
5. 桌機顯示右上角。
6. 手機顯示上方置中。
7. 將新增行、刪除行、不可刪除提示改用 Toast。

### 不要做

* 不要做通知佇列。
* 不要做複雜動畫。
* 不要做登入提示。

### 驗收標準

1. 新增行會顯示 toast。
2. 刪除行會顯示 toast。
3. 不能刪除時會顯示 error toast。
4. Toast 會自動消失。
5. 沒有 console error。

---

## Task 11：localStorage 自動儲存

### 目標

讓使用者重新整理後資料不會消失。

### 請完成

1. 建立 `hooks/useLocalAutosave.js`。
2. localStorage key 使用：

```txt
musician-tools-current-score
```

3. score 變更時自動儲存。
4. 頁面初次載入時讀取 localStorage。
5. 如果 localStorage 無資料，使用 `createEmptyScore()`。
6. localStorage 資料壞掉時不讓 app 崩潰。

### 不要做

* 不要做 Google Drive。
* 不要做 JSON 下載。
* 不要做匯入。
* 不要做登入。

### 驗收標準

1. 輸入資料後重新整理，資料仍存在。
2. 新增、刪除、編輯 row 後重新整理仍存在。
3. localStorage 無資料時可正常建立新譜。
4. 壞資料不會讓 app 崩潰。
5. 沒有 console error。

---

## Task 12：下載 `.musician.json`

### 目標

讓使用者可以下載目前樂譜。

### 請完成

1. 建立 `services/fileDownloadService.js`。
2. 建立下載 JSON 函式。
3. Navbar 加入「下載 JSON」按鈕。
4. 檔名格式：

```txt
歌曲名稱.musician.json
```

5. 若沒有歌名，使用：

```txt
untitled.musician.json
```

6. 下載成功後顯示 toast：

```txt
已下載 JSON
```

### 不要做

* 不要做匯入。
* 不要做 Google Drive。
* 不要做複製功能。

### 驗收標準

1. 點擊後會下載 `.musician.json`。
2. JSON 可正常打開。
3. JSON 內容包含完整 score。
4. 檔名會根據歌名產生。
5. 沒有 console error。

---

## Task 13：匯入 `.musician.json`

### 目標

讓使用者可以匯入之前下載的樂譜檔。

### 請完成

1. Navbar 加入「匯入 JSON」按鈕。
2. 使用 hidden file input。
3. 接受 `.json` 或 `.musician.json`。
4. 讀取後檢查：

   * 必須有 rows
   * rows 必須是 array
   * 每個 row 必須有 cells
   * cells 必須是 array
5. 格式正確時覆蓋目前 score。
6. 格式錯誤時顯示 error toast：

```txt
檔案格式錯誤
```

7. 匯入成功時顯示 success toast：

```txt
已匯入樂譜
```

### 不要做

* 不要做 Google Drive。
* 不要做拖放上傳。
* 不要做多檔匯入。
* 不要做格式轉換。

### 驗收標準

1. 可以匯入先前下載的 `.musician.json`。
2. 匯入後畫面更新。
3. 匯入後 localStorage 也更新。
4. 錯誤格式不會造成 app 崩潰。
5. 沒有 console error。

---

## Task 14：建立新譜功能

### 目標

讓使用者可以清空目前內容並建立新譜。

### 請完成

1. Navbar 加入「新譜」按鈕。
2. 點擊時跳出 confirm：

```txt
確定要建立新譜嗎？目前內容會被清空。
```

3. 使用者確認後，建立 `createEmptyScore()`。
4. 成功後顯示 toast：

```txt
已建立新譜
```

### 不要做

* 不要做模板選擇。
* 不要做復原功能。
* 不要做雲端備份。

### 驗收標準

1. 點擊新譜會詢問確認。
2. 取消時不會清空。
3. 確認後會清空並建立預設 4 行。
4. localStorage 會更新。
5. 沒有 console error。

---

## Task 15：純文字複製

### 目標

讓使用者可以將樂譜複製成純文字。

### 請完成

1. 建立 `utils/plainTextExport.js`。
2. Navbar 加入「複製純文字」按鈕。
3. 輸出格式：

```txt
歌曲：Fly Me To The Moon
作者：
Key: C
Tempo: 120
Time: 4/4

[Verse]
| Am7 | Dm7 | G7 | Cmaj7 |
| Fmaj7 | Bm7b5 | E7 | Am7 |

備註：
Swing feel
```

4. 使用 Clipboard API 複製。
5. 成功後顯示 toast：

```txt
已複製純文字
```

6. 失敗時顯示 error toast：

```txt
複製失敗
```

### 不要做

* 不要做 Google Docs HTML。
* 不要做 PDF。
* 不要做列印。
* 不要做分享連結。

### 驗收標準

1. 點擊後可以貼到記事本。
2. 格式清楚可讀。
3. section 有顯示。
4. notes 有顯示。
5. 沒有 console error。

---

## Task 16：Google Docs HTML 複製

### 目標

讓使用者可以複製格式化表格並貼到 Google Docs。

### 請完成

1. 建立 `services/exportHtmlService.js`。
2. 產生 HTML table。
3. 使用 inline style。
4. row 高度用 pt 單位。
5. cell 使用 4 欄平均寬度。
6. Navbar 加入「複製 Google Docs」按鈕。
7. 使用 Clipboard API 寫入：

   * text/html
   * text/plain
8. 若 `ClipboardItem` 不支援，fallback 到純文字複製。
9. 成功後顯示 toast：

```txt
已複製 Google Docs 格式
```

10. 失敗時顯示 error toast：

```txt
複製失敗
```

### HTML 概念

```html
<table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;">
  <tr style="height:31.18pt;">
    <td style="border:1px solid #000;padding:4pt;width:25%;">Am7</td>
    <td style="border:1px solid #000;padding:4pt;width:25%;">Dm7</td>
    <td style="border:1px solid #000;padding:4pt;width:25%;">G7</td>
    <td style="border:1px solid #000;padding:4pt;width:25%;">Cmaj7</td>
  </tr>
</table>
```

### 不要做

* 不要做 Google Drive。
* 不要做 PDF。
* 不要做樣式設定面板。
* 不要做自訂欄數。

### 驗收標準

1. 點擊後可貼到 Google Docs。
2. Google Docs 中應出現 4 欄表格。
3. 和弦內容正確。
4. row 高度有套用。
5. 若 HTML 複製失敗，仍可純文字 fallback。
6. 沒有 console error。

---

## Task 17：建立單位換算工具

### 目標

建立行高相關單位換算工具。

### 請完成

1. 建立 `utils/unitConverter.js`。
2. 實作：

```js
export function pxToCm(px) {
  return px / 37.8;
}

export function cmToPt(cm) {
  return cm * 28.35;
}

export function clampRowHeight(height) {
  return Math.min(5, Math.max(0.3, height));
}
```

3. 不需套用到 UI。

### 不要做

* 不要做拖曳功能。
* 不要改 ScoreRow。
* 不要改複製功能。

### 驗收標準

1. 函式可被 import。
2. 沒有 console error。
3. 現有功能不受影響。

---

## Task 18：滑鼠拖曳調整行高

### 目標

讓桌機使用者可以用滑鼠調整 row 高度。

### 請完成

1. 建立 `hooks/useRowResize.js`。
2. 在每一 row 加入拖曳把手。
3. 支援：

   * mousedown
   * mousemove
   * mouseup
4. 拖曳時更新 `row.height`。
5. 使用 `pxToCm()` 和 `clampRowHeight()`。
6. 更新 `updatedAt`。

### 不要做

* 不要做 touch 觸控。
* 不要做拖曳排序。
* 不要改 Google Docs 複製邏輯。

### 驗收標準

1. 桌機可拖曳調整行高。
2. 最小高度為 0.3 cm。
3. 最大高度為 5 cm。
4. 高度變更後 JSON preview 同步更新。
5. 沒有 console error。

---

## Task 19：手機觸控拖曳調整行高

### 目標

讓手機和平板可以用觸控調整 row 高度。

### 請完成

1. 在既有 `useRowResize.js` 中加入 touch 支援。
2. 支援：

   * touchstart
   * touchmove
   * touchend
3. 避免頁面滾動與拖曳衝突。
4. 拖曳把手需要足夠大。
5. 保持滑鼠拖曳功能正常。

### 不要做

* 不要做拖曳排序。
* 不要做雙指縮放。
* 不要改 row 資料格式。
* 不要改複製功能。

### 驗收標準

1. 手機可以拖曳調整 row 高度。
2. 桌機滑鼠拖曳仍正常。
3. 不會造成整頁異常跳動。
4. 沒有 console error。

---

## Task 20：手機底部工具列

### 目標

建立手機版固定底部操作列。

### 請完成

1. 建立 `components/MobileBottomBar.jsx`。
2. 手機版固定在底部。
3. 放入以下操作：

   * 新增行
   * 複製純文字
   * 下載 JSON
   * 新譜
4. 桌機版隱藏。
5. 主內容底部增加 padding，避免被工具列遮住。

### 不要做

* 不要做更多選單。
* 不要做 Google Drive。
* 不要做複雜動畫。
* 不要改 Navbar 桌機功能。

### 驗收標準

1. 手機寬度下會出現底部工具列。
2. 桌機寬度下不顯示。
3. 按鈕功能正常。
4. 工具列不遮住最後一行內容。
5. 沒有 console error。

---

## Task 21：列印樣式

### 目標

讓黑金畫面列印時轉成白底黑字。

### 請完成

1. 建立 `styles/print.css`。
2. 在 main 或 globals 中引入。
3. `@media print` 中：

   * 背景改白色
   * 文字改黑色
   * 隱藏 Navbar
   * 隱藏 MobileBottomBar
   * 隱藏 row controls
   * 隱藏拖曳把手
   * 隱藏操作按鈕
   * input / textarea 轉成透明底黑字
4. Navbar 加入「列印」按鈕，呼叫 `window.print()`。

### 不要做

* 不要做 PDF 匯出。
* 不要做列印設定面板。
* 不要做頁碼。
* 不要做 A4 分頁細節。

### 驗收標準

1. 點擊列印可開啟瀏覽器列印。
2. 預覽為白底黑字。
3. 不顯示操作按鈕。
4. 和弦格仍可閱讀。
5. 沒有 console error。

---

## Task 22：鍵盤快捷鍵

### 目標

提升桌機使用效率。

### 請完成

1. 支援 `Cmd/Ctrl + S`：

   * 顯示 toast：已儲存在本機
   * 阻止瀏覽器預設儲存網頁行為
2. 支援 `Cmd/Ctrl + Shift + C`：

   * 觸發 Google Docs 格式複製
3. 不要影響 textarea 正常輸入。

### 不要做

* 不要改 Tab 行為。
* 不要改 Enter 行為。
* 不要做自訂快捷鍵設定。
* 不要做下載 shortcut。

### 驗收標準

1. Cmd/Ctrl + S 不會跳出瀏覽器儲存網頁。
2. Cmd/Ctrl + S 會顯示已儲存在本機。
3. Cmd/Ctrl + Shift + C 可複製 Google Docs 格式。
4. textarea 輸入正常。
5. 沒有 console error。

---

## Task 23：移除 JSON Preview 並整理畫面

### 目標

完成 MVP 前的畫面整理。

### 請完成

1. 移除開發用 JSON preview。
2. 確認畫面只保留正式 UI。
3. 檢查桌機版間距。
4. 檢查手機版間距。
5. 檢查按鈕文字一致性。
6. 確認沒有 debug 區塊。

### 不要做

* 不要新增功能。
* 不要重構資料結構。
* 不要改核心邏輯。

### 驗收標準

1. 頁面沒有 JSON preview。
2. UI 乾淨可使用。
3. 桌機版正常。
4. 手機版正常。
5. 沒有 console error。

---

## Task 24：MVP 整體測試與修正

### 目標

確認第一階段 MVP 可正常使用。

### 請測試並修正

1. 開啟網頁後看到黑金風格介面。
2. 可以輸入歌名、artist、Key、Tempo、拍號。
3. 可以在 4 欄格子中輸入和弦。
4. 可以新增行。
5. 可以刪除行。
6. 可以上下移動行。
7. 可以拖曳調整行高。
8. 手機觸控可調整行高。
9. 重新整理頁面後內容仍存在。
10. 可以下載 `.musician.json`。
11. 可以匯入 `.musician.json`。
12. 可以複製 Google Docs 格式。
13. 可以複製純文字格式。
14. 可以列印白底黑字版本。
15. 手機版底部工具列正常顯示。
16. 錯誤操作會出現 toast。
17. 沒有 console error。

### 不要做

* 不要新增登入。
* 不要新增 Google Drive。
* 不要新增 LINE Bot。
* 不要新增官方樂譜庫。

---

# Phase 2：會員系統

從這個階段開始才加入登入與註冊。

---

## Task 25：安裝 Firebase 並建立設定

### 目標

加入 Firebase 基礎設定。

### 請完成

1. 安裝 Firebase。
2. 建立 `src/services/firebase.js`。
3. 初始化 Firebase app。
4. 初始化 Firebase Auth。
5. 初始化 Firestore。
6. 使用 `.env` 管理 Firebase config。
7. 建立 `.env.example`。

### 不要做

* 不要做登入頁。
* 不要做註冊頁。
* 不要寫入 Firestore。
* 不要做 Google Drive。

### 驗收標準

1. 專案可正常啟動。
2. Firebase 初始化沒有錯誤。
3. `.env.example` 有必要欄位。
4. 沒有 console error。

---

## Task 26：建立 AuthContext

### 目標

建立全站登入狀態管理。

### 請完成

1. 建立 `src/contexts/AuthContext.jsx`。
2. 使用 Firebase `onAuthStateChanged`。
3. 提供：

   * currentUser
   * userProfile
   * loading
   * role
   * status
4. 登入後從 Firestore 讀取 user profile。
5. 未登入時清空 profile。

### 不要做

* 不要做 UI。
* 不要做登入頁。
* 不要做註冊頁。
* 不要做 admin 頁。

### 驗收標準

1. AuthProvider 可包住 App。
2. 未登入時 currentUser 為 null。
3. 登入狀態變化不會造成 app 崩潰。
4. 沒有 console error。

---

## Task 27：建立註冊頁

### 目標

讓使用者可以建立帳號。

### 請完成

1. 建立 `/register` route。
2. 建立 `pages/RegisterPage.jsx`。
3. 使用 Email / Password 註冊。
4. 註冊成功後，在 Firestore 建立 user profile：

```js
{
  uid,
  email,
  displayName: "",
  role: "normal",
  status: "active",
  createdAt,
  updatedAt
}
```

5. 註冊成功後導向首頁或 `/my-scores`。
6. 錯誤時顯示 toast。

### 不要做

* 不要讓使用者選 role。
* 不要做 Google Login。
* 不要做 LINE Login。
* 不要做 admin 功能。

### 驗收標準

1. 可以註冊新帳號。
2. Firestore 有 user profile。
3. 預設 role 是 `normal`。
4. 預設 status 是 `active`。
5. 沒有 console error。

---

## Task 28：建立登入頁

### 目標

讓使用者可以登入網站。

### 請完成

1. 建立 `/login` route。
2. 建立 `pages/LoginPage.jsx`。
3. 使用 Email / Password 登入。
4. 登入成功後讀取 user profile。
5. 如果 `status === "disabled"`，阻止使用並顯示錯誤。
6. 登入成功後導向首頁或前一頁。
7. 錯誤時顯示 toast。

### 不要做

* 不要做 Google Login。
* 不要做 LINE Login。
* 不要做忘記密碼。
* 不要做 admin 頁。

### 驗收標準

1. 可以登入。
2. 錯誤密碼會提示。
3. disabled 使用者不可使用。
4. 登入後 Navbar 顯示使用者狀態。
5. 沒有 console error。

---

## Task 29：建立登出功能

### 目標

讓使用者可以登出。

### 請完成

1. Navbar 顯示登入 / 登出狀態。
2. 已登入時顯示 email。
3. 已登入時顯示登出按鈕。
4. 點擊登出後 Firebase signOut。
5. 登出後導回首頁。
6. 顯示 toast：已登出。

### 不要做

* 不要做個人資料編輯。
* 不要做 Google Drive。
* 不要做 admin。

### 驗收標準

1. 已登入可登出。
2. 登出後 currentUser 清空。
3. 登出後仍可使用本機打譜。
4. 沒有 console error。

---

## Task 30：建立 Route Guard

### 目標

保護需要登入的頁面。

### 請完成

1. 建立 `components/ProtectedRoute.jsx`。
2. 未登入導向 `/login`。
3. `status === "disabled"` 時不可進入。
4. 預留 role 檢查參數。

### 不要做

* 不要做 admin 後台。
* 不要做官方譜庫。
* 不要做 Google Drive。

### 驗收標準

1. 未登入不能進入受保護頁面。
2. 已登入可以進入。
3. disabled 使用者不可進入。
4. 沒有 console error。

---

# Phase 3：管理員後台

---

## Task 31：建立 Admin Route Guard

### 目標

只有 admin 可以進入管理員後台。

### 請完成

1. ProtectedRoute 支援 allowedRoles。
2. 建立 `/admin` route。
3. 只有 `role === "admin"` 可以進入。
4. 非 admin 顯示無權限或導回首頁。

### 不要做

* 不要做使用者列表。
* 不要做修改 role。
* 不要做官方譜庫。

### 驗收標準

1. admin 可以進入 `/admin`。
2. normal 不可進入。
3. official 不可進入。
4. 未登入不可進入。
5. 沒有 console error。

---

## Task 32：管理員使用者列表

### 目標

讓管理員查看所有註冊使用者。

### 請完成

1. 建立 `pages/AdminPage.jsx`。
2. 從 Firestore 讀取 users collection。
3. 顯示：

   * email
   * displayName
   * role
   * status
   * createdAt
   * updatedAt
4. 加入 loading 與 error 狀態。

### 不要做

* 不要做 role 修改。
* 不要做停用。
* 不要做搜尋。

### 驗收標準

1. admin 可看到使用者列表。
2. normal 無法進入。
3. official 無法進入。
4. 沒有 console error。

---

## Task 33：管理員修改使用者角色

### 目標

讓管理員可以調整使用者階級。

### 請完成

1. 在使用者列表中加入 role select。
2. 可選：

   * normal
   * official
3. admin 可以把使用者從 normal 改成 official。
4. admin 可以把 official 改回 normal。
5. 更新 Firestore `updatedAt`。
6. 成功後顯示 toast。

### 不要做

* 不要提供建立 admin 的 UI。
* 不要讓使用者修改自己的 role。
* 不要做批次操作。

### 驗收標準

1. admin 可修改 normal / official。
2. Firestore role 會更新。
3. UI 會同步更新。
4. 沒有 console error。

---

## Task 34：管理員停用使用者

### 目標

讓管理員可以停用或啟用使用者。

### 請完成

1. 在使用者列表中加入 status select。
2. 可選：

   * active
   * disabled
3. admin 可以停用使用者。
4. admin 可以重新啟用使用者。
5. 更新 Firestore `updatedAt`。
6. 成功後顯示 toast。

### 不要做

* 不要刪除 Firebase Auth 帳號。
* 不要刪除使用者資料。
* 不要做批次操作。

### 驗收標準

1. admin 可修改 active / disabled。
2. disabled 使用者下次登入不可使用。
3. Firestore status 會更新。
4. 沒有 console error。

---

# Phase 4：個人 Google Drive

---

## Task 35：建立 Google Drive 連線基礎

### 目標

讓登入使用者可授權 Google Drive。

### 請完成

1. 建立 Google Drive service。
2. 載入 Google Identity Services。
3. 取得 Drive access token。
4. Scope 至少包含可建立與讀取 app 需要的檔案。
5. Navbar 顯示「連接 Google Drive」。

### 不要做

* 不要儲存檔案。
* 不要讀取檔案。
* 不要做官方 Drive。
* 不要做 LINE Bot。

### 驗收標準

1. 已登入使用者可點擊連接 Google Drive。
2. 授權成功後有 access token。
3. 未登入者不可使用 Drive 功能。
4. 沒有 console error。

---

## Task 36：儲存到個人 Google Drive

### 目標

讓一般使用者可以將樂譜存到自己的 Google Drive。

### 請完成

1. 建立或尋找 `Musician Tools` 資料夾。
2. 將目前 score 儲存為：

```txt
{songId}.musician.json
```

3. 設定：

   * libraryType: personal
   * ownerUid: currentUser.uid
   * ownerEmail: currentUser.email
4. 儲存成功後顯示 toast。

### 不要做

* 不要做官方 Drive。
* 不要做檔案列表。
* 不要做公開分享。

### 驗收標準

1. 登入且授權 Drive 後可儲存。
2. 檔案出現在使用者自己的 Google Drive。
3. JSON 內容正確。
4. 未登入不可儲存。
5. 沒有 console error。

---

## Task 37：我的樂譜頁

### 目標

讓使用者看到自己的 Google Drive 樂譜。

### 請完成

1. 建立 `/my-scores` route。
2. 建立 `pages/MyScoresPage.jsx`。
3. 從使用者 Drive 的 `Musician Tools` 資料夾讀取 `.musician.json`。
4. 顯示歌名、Key、更新時間。
5. 點擊可載入到編輯器。

### 不要做

* 不要做官方樂譜。
* 不要做搜尋。
* 不要做刪除。
* 不要做分享。

### 驗收標準

1. 登入並授權 Drive 後可看到自己的譜。
2. 點擊可開啟譜。
3. 未登入不可進入。
4. 沒有 console error。

---

# Phase 5：官方 Google Drive 樂譜庫

---

## Task 38：建立 Official Role Guard

### 目標

只有 official 與 admin 可管理官方樂譜。

### 請完成

1. ProtectedRoute 支援：

```txt
admin
official
```

2. 建立 `/official-library` route。
3. normal 不可進入管理模式。
4. 未登入不可進入管理模式。

### 不要做

* 不要做官方譜列表。
* 不要做新增刪除。
* 不要做 Firestore 索引。

### 驗收標準

1. admin 可進入。
2. official 可進入。
3. normal 不可進入管理模式。
4. 未登入不可進入管理模式。
5. 沒有 console error。

---

## Task 39：官方樂譜庫列表

### 目標

顯示官方樂譜庫中的樂譜。

### 請完成

1. 建立 `pages/OfficialLibraryPage.jsx`。
2. 從官方 Google Drive 資料夾或 Shared Drive 讀取 `.musician.json`。
3. 顯示：

   * title
   * artist
   * keyInfo
   * tags
   * lineSearchEnabled
   * updatedAt
4. admin / official 可進入。

### 不要做

* 不要做新增。
* 不要做編輯。
* 不要做刪除。
* 不要做 LINE Bot。

### 驗收標準

1. admin 可看到官方樂譜列表。
2. official 可看到官方樂譜列表。
3. normal 不可管理官方樂譜。
4. 沒有 console error。

---

## Task 40：新增官方樂譜

### 目標

讓 admin / official 可以新增樂譜到官方庫。

### 請完成

1. 在編輯器加入「儲存到官方樂譜庫」按鈕。
2. 只有 admin / official 可看到。
3. 儲存時設定：

   * libraryType: official
   * visibility: public
   * officialLibrary.enabled: true
   * officialLibrary.publishedByUid
   * officialLibrary.publishedByEmail
   * officialLibrary.publishedAt
4. 儲存到官方 Google Drive。
5. 寫入 Firestore 官方樂譜索引。
6. 顯示 toast。

### 不要做

* 不要做刪除。
* 不要做 LINE Bot。
* 不要讓 normal 使用。

### 驗收標準

1. admin / official 可儲存官方譜。
2. normal 看不到按鈕。
3. 官方 Drive 有檔案。
4. Firestore 有索引。
5. 沒有 console error。

---

## Task 41：編輯官方樂譜

### 目標

讓 admin / official 可以修改官方譜。

### 請完成

1. 從官方樂譜庫開啟譜。
2. 編輯後可更新同一個官方檔案。
3. 同步更新 Firestore 索引。
4. 更新 `updatedAt`。
5. 顯示 toast。

### 不要做

* 不要做刪除。
* 不要做版本紀錄。
* 不要做多人同步。

### 驗收標準

1. admin / official 可編輯官方譜。
2. 更新後官方 Drive 檔案改變。
3. Firestore 索引同步更新。
4. normal 不可編輯。
5. 沒有 console error。

---

## Task 42：刪除官方樂譜

### 目標

讓 admin / official 可以刪除官方譜。

### 請完成

1. 官方樂譜列表加入刪除按鈕。
2. 點擊時 confirm。
3. 刪除官方 Google Drive 檔案。
4. 刪除 Firestore 索引。
5. 顯示 toast。

### 不要做

* 不要做批次刪除。
* 不要做回收站還原。
* 不要做 normal 刪除。

### 驗收標準

1. admin / official 可刪除官方譜。
2. normal 不可刪除。
3. Drive 檔案被刪除或移至垃圾桶。
4. Firestore 索引被刪除。
5. 沒有 console error。

---

## Task 43：設定 LINE 可查詢

### 目標

讓 admin / official 控制哪些官方譜可被 LINE Bot 搜尋。

### 請完成

1. 官方樂譜列表加入 `lineSearchEnabled` toggle。
2. 可切換 true / false。
3. 更新官方 JSON。
4. 更新 Firestore 索引。
5. 顯示 toast。

### 不要做

* 不要做 LINE Bot。
* 不要做 webhook。
* 不要做公開頁。

### 驗收標準

1. admin / official 可切換。
2. normal 不可切換。
3. Firestore 索引同步更新。
4. 沒有 console error。

---

# Phase 6：公開樂譜頁

---

## Task 44：建立公開樂譜頁

### 目標

建立未來 LINE Bot 可分享的看譜頁。

### 請完成

1. 建立 `/songs/:songId` route。
2. 根據 songId 從官方樂譜索引查詢。
3. 只顯示：

   * libraryType === official
   * visibility === public
   * lineSearchEnabled === true
4. 讀取完整樂譜 JSON。
5. 以唯讀方式顯示。
6. 手機版排版優先。

### 不要做

* 不要做 LINE Bot。
* 不要做編輯。
* 不要做登入限制。

### 驗收標準

1. 公開譜可用網址開啟。
2. 私人譜不能開啟。
3. lineSearchEnabled false 不能開啟。
4. 手機版可讀。
5. 沒有 console error。

---

# Phase 7：LINE Official 查譜 Bot

這一階段需要後端，不要在前端 MVP 階段實作。

---

## Task 45：建立 LINE Webhook Server

### 目標

建立 LINE Bot 後端服務。

### 請完成

1. 建立 Node.js / Express 或 serverless function。
2. 建立 `/line/webhook` endpoint。
3. 驗證 LINE signature。
4. 接收 message event。
5. 暫時回覆測試訊息。

### 不要做

* 不要查 Google Drive。
* 不要查 Firestore。
* 不要做歌名搜尋。

### 驗收標準

1. LINE webhook 可連通。
2. signature 驗證正常。
3. 使用者傳訊息可收到測試回覆。
4. 沒有 server error。

---

## Task 46：LINE 歌名解析

### 目標

解析使用者輸入的歌名。

### 請完成

1. 支援私訊直接輸入歌名。
2. 支援群組 tag 官方帳號後輸入歌名。
3. 群組中未 tag 官方帳號時不回覆。
4. 清理多餘空白。
5. 取得 query song title。

### 不要做

* 不要搜尋資料庫。
* 不要回覆正式樂譜。

### 驗收標準

1. 私訊可取得歌名。
2. 群組 tag 可取得歌名。
3. 群組未 tag 不回覆。
4. 沒有 server error。

---

## Task 47：LINE 查詢官方樂譜索引

### 目標

讓 LINE Bot 根據歌名搜尋官方譜。

### 請完成

1. 查詢 Firestore 官方樂譜索引。
2. 搜尋：

   * title
   * aliases
   * tags
3. 只查：

   * libraryType === official
   * visibility === public
   * lineSearchEnabled === true
4. 回傳搜尋結果。

### 不要做

* 不要回傳私人譜。
* 不要搜尋 normal 使用者 Drive。
* 不要直接回傳完整 JSON。

### 驗收標準

1. 可用歌名找到譜。
2. 可用 aliases 找到譜。
3. lineSearchEnabled false 不會被找到。
4. 私人譜不會被找到。
5. 沒有 server error。

---

## Task 48：LINE 回覆樂譜連結

### 目標

讓 LINE Bot 回覆樂譜連結。

### 請完成

1. 找到一首時回覆：

```txt
找到樂譜：{title}
Key: {keyInfo}
查看樂譜：{url}/songs/{songId}
```

2. 找到多首時回覆前 5 筆。
3. 找不到時回覆：

```txt
找不到「{query}」的樂譜。
請嘗試輸入完整歌名或常見別名。
```

### 不要做

* 不要直接在 LINE 顯示完整和弦表格。
* 不要回傳私人譜。
* 不要做 Flex Message，除非另外指定。

### 驗收標準

1. 找到一首時回覆連結。
2. 找到多首時回覆清單。
3. 找不到時回覆提示。
4. 群組中未 tag 不回覆。
5. 沒有 server error。