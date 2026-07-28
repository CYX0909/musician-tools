# Musician Tools / 樂手工具

製作單位：CYX STUDIO

**Musician Tools** 是一款專為樂手、音樂製作人、詞曲創作者與敬拜團設計的響應式線上和弦製譜系統。

本專案主打 **黑金風格介面、4 欄和弦格、手機友善操作、Google Docs 防跑版複製、Google Drive 雲端儲存、官方樂譜庫與未來 LINE Official Account 查譜功能**。

---

## 一、專案定位

Musician Tools 的核心目標是解決樂手在練團、排練、寫歌與演出時的製譜痛點。

### 主要痛點

1. 紙本和弦譜修改困難。
2. Word / Google Docs 表格排版容易跑版。
3. 演出環境昏暗，白底網站或 APP 太刺眼。
4. 手機、平板、電腦之間不容易同步。
5. 樂團或敬拜團找譜不方便。
6. 群組中常需要臨時查詢某首歌的譜。

### 解決方向

Musician Tools 提供：

* 黑金風格低光源介面。
* 4 欄式和弦格編輯器。
* 響應式 Web App。
* localStorage 本機自動儲存。
* `.musician.json` 匯入 / 匯出。
* Google Docs 格式化複製。
* 列印白底黑字樣式。
* 註冊 / 登入功能。
* 使用者角色與權限管理。
* 個人 Google Drive 樂譜儲存。
* 官方 Google Drive 樂譜庫。
* 未來 LINE Official Account 自動查譜。

---

## 二、產品特色

### 1. 黑金風格介面

設計基調：

```txt
Deep Black：#111111
Panel Black：#1A1A1A
Gold：#FFD700
Soft White：#EEEEEE
Muted Gray：#888888
Danger Red：#FF4D4D
```

黑金介面適合：

* Live House
* 錄音室
* 教會敬拜
* 舞台側台
* 低光源排練空間

---

### 2. 4 欄和弦製譜

每一行樂譜包含：

* Section 欄位，例如 Verse、Chorus、Bridge。
* 4 個和弦格。
* 可調整高度。
* 可新增、刪除、上下移動。

---

### 3. 響應式網站

本專案以網站形式開發，必須支援：

| 裝置 | 使用情境                  |
| -- | --------------------- |
| 桌機 | 編輯、整理、複製到 Google Docs |
| 平板 | 排練、看譜、演出前修改           |
| 手機 | 快速查譜、臨時修改、LINE 分享     |

---

### 4. Google Docs 防跑版複製

系統會將和弦譜轉成 HTML table，並透過 Clipboard API 複製。

貼到 Google Docs 時，盡量保留：

* 4 欄表格
* row 高度
* 邊框
* 文字內容
* 基本排版

---

### 5. 雲端與官方譜庫

未來系統會支援兩種樂譜儲存模式：

| 模式               | 說明                          |
| ---------------- | --------------------------- |
| Personal Drive   | 一般使用者儲存到自己的 Google Drive    |
| Official Library | 官方使用者或管理員儲存到官方 Google Drive |

---

### 6. LINE Official Account 查譜

未來使用者可以：

1. 加入 LINE Official Account。
2. 或把 LINE Official Account 邀請進群組。
3. 在群組 tag 官方帳號並輸入歌名。
4. 系統自動回覆對應樂譜連結。

範例：

```txt
@MusicianTools 何等恩典
```

Bot 回覆：

```txt
找到樂譜：何等恩典
Key: G
查看樂譜：https://your-domain.com/songs/{songId}
```

---

## 三、使用者角色與權限

系統分成三種角色。

### 1. Admin 管理員

管理員是網站擁有者。

權限：

* 管理所有註冊使用者。
* 調整使用者角色。
* 停用使用者帳號。
* 管理官方樂譜庫。
* 新增、刪除、修改、查詢官方譜。
* 設定 LINE Bot 是否可查詢某首譜。

---

### 2. Normal 一般使用者

一般使用者是註冊並登入後的基本會員。

權限：

* 登入網站。
* 自行打譜。
* 編輯自己的樂譜。
* 儲存樂譜到自己的 Google Drive。
* 從自己的 Google Drive 開啟樂譜。
* 匯入 / 匯出 `.musician.json`。
* 複製 Google Docs 格式。
* 複製純文字格式。
* 列印樂譜。

限制：

* 不可管理官方樂譜庫。
* 不可修改其他使用者。
* 不可調整自己的角色。
* 不可控制 LINE Bot 查詢資料。

---

### 3. Official 官方使用者

官方使用者由管理員授權。

權限：

* 擁有一般使用者所有功能。
* 可以新增官方樂譜。
* 可以編輯官方樂譜。
* 可以刪除官方樂譜。
* 可以查詢官方樂譜。
* 可以設定樂譜是否允許 LINE Bot 查詢。

限制：

* 不可管理使用者。
* 不可調整角色。
* 不可建立管理員。
* 不可停用帳號。

---

## 四、權限矩陣

| 功能                  | 未登入 | 一般使用者 | 官方使用者 | 管理員 |
| ------------------- | --: | ----: | ----: | --: |
| 使用本機打譜              |   可 |     可 |     可 |   可 |
| localStorage 暫存     |   可 |     可 |     可 |   可 |
| 匯出 JSON             |   可 |     可 |     可 |   可 |
| 匯入 JSON             |   可 |     可 |     可 |   可 |
| 複製 Google Docs      |   可 |     可 |     可 |   可 |
| 列印                  |   可 |     可 |     可 |   可 |
| 儲存到自己的 Google Drive |  不可 |     可 |     可 |   可 |
| 讀取自己的 Google Drive  |  不可 |     可 |     可 |   可 |
| 新增官方譜               |  不可 |    不可 |     可 |   可 |
| 編輯官方譜               |  不可 |    不可 |     可 |   可 |
| 刪除官方譜               |  不可 |    不可 |     可 |   可 |
| 設定 LINE 可查詢         |  不可 |    不可 |     可 |   可 |
| 管理使用者               |  不可 |    不可 |    不可 |   可 |
| 調整使用者角色             |  不可 |    不可 |    不可 |   可 |

---

## 五、建議技術架構

### Frontend

```txt
React
Vite
Tailwind CSS
React Router
```

### Authentication

建議使用：

```txt
Firebase Authentication
```

用途：

* 註冊
* 登入
* 登出
* Email / Password
* 未來可擴充 Google Login

### User Database

建議使用：

```txt
Firestore
```

用途：

* 儲存使用者 profile
* 儲存 role
* 儲存 status
* 儲存官方樂譜索引
* 未來支援 LINE Bot 搜尋

### Score Storage

建議使用：

```txt
Google Drive
```

用途：

* 儲存完整 `.musician.json`
* 個人 Google Drive
* 官方 Google Drive / Shared Drive

### Future Backend

未來 LINE Bot 需要後端服務。

可選：

```txt
Node.js + Express
Next.js API Routes
Cloudflare Workers
Google Cloud Functions
Vercel Serverless Functions
```

後端負責：

* 接收 LINE Webhook
* 驗證 LINE signature
* 解析歌名
* 搜尋官方樂譜
* 回覆 LINE 訊息

---

## 六、建議路由

```txt
/
```

首頁與製譜編輯器。

```txt
/login
```

登入頁。

```txt
/register
```

註冊頁。

```txt
/my-scores
```

我的樂譜。

```txt
/official-library
```

官方樂譜庫。

```txt
/admin
```

管理員後台。

```txt
/songs/:songId
```

公開樂譜頁，未來 LINE Bot 會回覆此連結。

---

## 七、樂譜資料格式

每份樂譜使用 `.musician.json` 格式。

```json
{
  "schemaVersion": 1,
  "appVersion": "1.0.0",

  "songId": "uuid-v4-song-id",
  "title": "未命名歌曲",
  "aliases": [],
  "artist": "",
  "tags": [],

  "keyInfo": "Key: C",
  "timeSignature": "4/4",
  "tempo": "",
  "notes": "",

  "visibility": "private",
  "libraryType": "personal",
  "lineSearchEnabled": false,

  "ownerUid": null,
  "ownerEmail": "",

  "officialLibrary": {
    "enabled": false,
    "publishedByUid": "",
    "publishedByEmail": "",
    "publishedAt": null
  },

  "createdAt": "2026-07-05T00:00:00.000Z",
  "updatedAt": "2026-07-05T00:00:00.000Z",

  "rows": [
    {
      "id": "uuid-v4-row-id",
      "type": "grid",
      "section": "",
      "cells": ["", "", "", ""],
      "height": 1.1,
      "align": "left"
    }
  ]
}
```

---

## 八、使用者資料格式

Firestore 中的使用者 profile 建議格式：

```json
{
  "uid": "firebase-auth-user-id",
  "email": "user@example.com",
  "displayName": "",
  "role": "normal",
  "status": "active",
  "createdAt": "2026-07-05T00:00:00.000Z",
  "updatedAt": "2026-07-05T00:00:00.000Z"
}
```

### role

```txt
admin
normal
official
```

### status

```txt
active
disabled
```

---

## 九、官方樂譜索引格式

Firestore 中可建立官方譜索引，方便 LINE Bot 搜尋。

```json
{
  "songId": "uuid-v4-song-id",
  "title": "何等恩典",
  "aliases": ["Amazing Grace"],
  "artist": "",
  "keyInfo": "Key: G",
  "tags": ["敬拜", "慢歌"],
  "driveFileId": "google-drive-file-id",
  "libraryType": "official",
  "visibility": "public",
  "lineSearchEnabled": true,
  "updatedAt": "2026-07-05T00:00:00.000Z"
}
```

LINE Bot 未來只應查詢：

```txt
libraryType === "official"
visibility === "public"
lineSearchEnabled === true
```

---

## 十、開發階段

### Phase 1：網站 MVP

完成響應式製譜網站。

包含：

* 黑金風格 UI
* 4 欄和弦編輯器
* localStorage 自動儲存
* `.musician.json` 匯入 / 匯出
* Google Docs 複製
* 純文字複製
* 列印樣式
* 手機底部工具列

---

### Phase 2：會員系統

包含：

* Firebase Authentication
* 註冊
* 登入
* 登出
* AuthContext
* 使用者 profile
* role / status
* route guard

---

### Phase 3：管理員後台

包含：

* `/admin`
* 使用者列表
* 修改使用者角色
* 停用使用者
* admin route guard

---

### Phase 4：個人 Google Drive

包含：

* 使用者連接 Google Drive
* 儲存到自己的 Google Drive
* 從自己的 Google Drive 開啟
* 我的樂譜頁

---

### Phase 5：官方 Google Drive 樂譜庫

包含：

* 官方樂譜庫頁
* 官方譜新增
* 官方譜查詢
* 官方譜編輯
* 官方譜刪除
* `lineSearchEnabled`
* Firestore 搜尋索引

---

### Phase 6：公開樂譜頁

包含：

* `/songs/:songId`
* 手機友善看譜模式
* 唯讀模式
* LINE Bot 可分享連結

---

### Phase 7：LINE Official Account 查譜 Bot

包含：

* LINE Messaging API
* Webhook server
* 群組 tag 判斷
* 歌名搜尋
* 回覆公開樂譜連結

---

## 十一、開發原則

1. 第一階段不要做登入。
2. 第一階段不要做 Google Drive。
3. 第一階段不要做 LINE Bot。
4. 每次開發只做指定功能。
5. 不要自行加入未要求功能。
6. 權限檢查不能只靠前端隱藏按鈕。
7. 官方樂譜與個人樂譜必須分開。
8. LINE Bot 不可查詢私人樂譜。
9. 管理員才能調整使用者角色。
10. 官方使用者只能管理官方譜，不能管理使用者。

---

## 十二、安裝與啟動

```bash
npm install
npm run dev
```

正式建置：

```bash
npm run build
```

預覽正式建置：

```bash
npm run preview
```

---

## 十三、專案目標標語

```txt
不跑版、不刺眼、隨手就能寫譜。
```

或：

```txt
Musician Tools：為舞台、練團與創作而生的黑金和弦製譜工具。
```
