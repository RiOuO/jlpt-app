# 日檢通(jlpt-app)

JLPT N5–N1 文法、單字與試題練習 PWA。繁體中文介面,支援淺色/深色主題與離線使用。

- 前端:Vite + Vue 3 + Pinia + Vue Router(Hash 模式)
- PWA:vite-plugin-pwa(Workbox)
- 後端:Supabase(Auth + PostgreSQL + RLS)
- 部署:GitHub Actions → GitHub Pages

詳細規格見 [製作計畫書.md](./製作計畫書.md)。

## 開發

```bash
npm install
npm run dev      # 開發伺服器
npm run build    # 建置到 dist/
npm run preview  # 預覽建置結果
```

## 環境變數

`.env`(可公開,安全由 RLS 把關):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...   # publishable key
```

`service_role` key 絕不放入版控與前端;僅在本機匯入內容時以環境變數提供。

## 部署

push 到 `main` 即自動建置部署 GitHub Pages(`.github/workflows/deploy.yml`)。
repo 名稱需為 `jlpt-app`;若不同,請修改 `vite.config.js` 的 `BASE`。

GitHub repo 設定:Settings → Pages → Source 選「GitHub Actions」。

## 資料庫

Schema 見 `supabase/migrations/`。所有使用者資料表皆啟用 RLS(僅本人可讀寫);
內容表(文法/單字/題庫)為公開唯讀。
