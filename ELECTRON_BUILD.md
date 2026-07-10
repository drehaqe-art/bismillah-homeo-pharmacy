# Windows ডেস্কটপ অ্যাপ বিল্ড গাইড

বিসমিল্লাহ হোমিও ফার্মেসী Electron দিয়ে Windows ডেস্কটপ অ্যাপে রূপান্তরিত হয়েছে।

## ⚠️ এই ধাপে কী হয়েছে (Phase 1: Packaging Setup)

- ✅ Electron main process (`electron/main.cjs`)
- ✅ electron-builder Windows NSIS installer config (`electron-builder.json`)
- ✅ Bengali মেনু, প্রিন্ট সাপোর্ট, ফুল-স্ক্রিন

## ⏭️ এখনো বাকি (Phase 2 — পরের ধাপে করতে হবে)

বর্তমান অ্যাপ Supabase (cloud DB) ব্যবহার করে। সম্পূর্ণ অফলাইন করতে নিচের কাজগুলো করতে হবে:

1. **SQLite migration**: `better-sqlite3` যোগ করে সব Supabase কল প্রতিস্থাপন
2. **লোকাল ফাইল ব্যাকআপ**: SQLite DB ফাইল কপি/রিস্টোর
3. **Auth অপসারণ**: লোকাল মোডে লগইন বাইপাস
4. **Static SPA build**: TanStack Start-এর SSR অংশ লোকাল Node সার্ভার হিসেবে চালানো অথবা SPA-only mode

বর্তমান সেটআপে অ্যাপ ইন্টারনেট ছাড়া চলবে না — কারণ Supabase এখনো রিমোট।

## 🔨 Windows-এ Installer বিল্ড করার ধাপ

আপনার Windows PC-তে:

```powershell
# 1. Dependencies ইনস্টল
npm install
npm install --save-dev electron electron-builder

# 2. অ্যাপ বিল্ড (Vite/Nitro)
npm run build

# 3. Windows installer তৈরি
npx electron-builder --win --config electron-builder.json
```

আউটপুট: `electron-dist/BismillahHomeoPharmacy-Setup-x.x.x.exe`

## 🖥️ লোকালি Electron রান করতে

```bash
# Terminal 1: Vite dev server
npm run dev

# Terminal 2: Electron
npx electron electron/main.cjs
```

## 📁 আইকন

`electron/icon.png` — কমপক্ষে 512×512 px PNG রাখুন (এখন placeholder নেই, যোগ করতে হবে)।

## পরবর্তী ধাপ চাইলে বলুন

> "SQLite migration শুরু করুন" — তখন patients, prescriptions, pharmacy সব লোকাল DB-তে নেওয়া হবে।
