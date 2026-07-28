# Environment Setup / 環境變數申請清單

本專案的 `.env` 不應提交到版本控制。請先複製 `.env.example` 成 `.env`，再填入以下資料。

## Firebase

需要到 Firebase Console 建立 Web App，並啟用 Authentication / Email Password 與 Firestore。

```txt
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

用途：

- Firebase Authentication 註冊、登入、登出。
- Firestore 使用者 profile。
- Firestore 官方樂譜索引。

## Google OAuth / Google Drive

需要到 Google Cloud Console 建立 OAuth Client ID，類型選 Web application，並加入本機與正式網址的 Authorized JavaScript origins。

```txt
VITE_GOOGLE_CLIENT_ID=
VITE_GOOGLE_API_KEY=
```

用途：

- Google Identity Services 取得 Google Drive access token。
- 個人 Google Drive 儲存與讀取 `.musician.json`。
- 官方 Google Drive 樂譜庫管理。
- 公開樂譜頁讀取允許公開存取的官方 Drive JSON 檔。

## Official Google Drive Library

需要建立官方 Google Drive 資料夾或 Shared Drive 中的資料夾，並把資料夾 ID 填入：

```txt
VITE_OFFICIAL_DRIVE_FOLDER_ID=
```

用途：

- admin / official 使用者新增官方譜。
- admin / official 使用者讀取官方譜列表。
- admin / official 使用者更新與刪除官方譜。

注意：

- 使用者的 Google 帳號必須有該官方資料夾的存取權。
- 若使用 Shared Drive，Google Drive API 權限與資料夾共享設定都必須允許該帳號讀寫。
- Firestore Security Rules 仍需要限制只有 admin / official 可以寫入官方索引。

## LINE Official Account

需要到 [LINE Developers Console](https://developers.line.biz/console/) 建立 Messaging API Channel，並在 `functions/.env` 填入以下資料。這些值是伺服器端密鑰，**不可**加上 `VITE_` 前綴，也不可填入前端根目錄的 `.env`。

```txt
LINE_CHANNEL_SECRET=
LINE_CHANNEL_ACCESS_TOKEN=
LINE_BOT_USER_ID=
PUBLIC_SITE_URL=
```

用途：

- `LINE_CHANNEL_SECRET`：驗證 LINE webhook 簽章。
- `LINE_CHANNEL_ACCESS_TOKEN`：呼叫 LINE Messaging API 回覆訊息。
- `LINE_BOT_USER_ID`：判斷群組或聊天室是否有標記官方帳號。
- `PUBLIC_SITE_URL`：產生公開樂譜網址，例如 `https://musician-tools.example.com`。

部署前還需在 LINE Developers Console 的 Messaging API 頁面，將 Webhook URL 設為：

```txt
https://asia-east1-<firebase-project-id>.cloudfunctions.net/lineWebhook/line/webhook
```

實際網址會依 Firebase Functions 部署輸出為準。啟用 Webhook 後，建議在 LINE Console 執行 Verify。

## Firebase 部署與權限

專案已包含 `firestore.rules` 與 `firebase.json`。部署前需安裝並登入 Firebase CLI：

```bash
npm install -g firebase-tools
firebase login
firebase use <firebase-project-id>
npm --prefix functions install
firebase deploy --only firestore:rules,functions
```

第一個管理員必須在 Firebase Console 的 Firestore 中，將該使用者 `users/{uid}` 文件的 `role` 手動改為 `admin`。此操作刻意不提供前端入口。

官方譜索引新增了 `searchTerms`，供 LINE 精確搜尋標題、別名與標籤。既有的官方譜請重新儲存一次，或在官方譜庫切換一次 LINE 查詢設定，讓索引自動補上這個欄位。
