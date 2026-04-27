## Moris Guide (Android-first mobile)

### 1) Setup env
Create `mobile/.env` from `mobile/.env.example`:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### 2) Install deps
This project installs reliably on Windows using pnpm via npx:

```bash
cd mobile
npx pnpm@latest install
```

### 3) Run Android

```bash
cd mobile
npx expo start
```

Then press `a` to open Android (emulator or device).

