# WinStore - Free Windows Software Marketplace

A fully responsive, modern dark-themed Free Software Marketplace web application designed to host and showcase Windows `.exe` applications over time. Powered by Supabase (PostgreSQL + Storage) for 100% free serverless backend hosting.

---

## 🚀 Setup Instructions

### 1. Supabase Project Setup
1. Create a free account at [Supabase](https://supabase.com).
2. Create a new Supabase Project.
3. Go to **SQL Editor** in your Supabase Dashboard, paste the contents of `schema.sql`, and click **Run** to set up your tables, indexes, RLS policies, and the secure download RPC function.
4. Go to **Storage** and create two **Public** buckets:
   - `app-thumbnails`
   - `app-files`
5. Go to **Authentication -> Users** and create an admin user email and password.

### 2. Configure Supabase Credentials
1. Open `supabase-config.js`.
2. Replace `'YOUR_SUPABASE_PROJECT_URL'` and `'YOUR_SUPABASE_ANON_KEY'` with your actual Supabase project credentials found under **Project Settings -> API**.

```javascript
const SUPABASE_URL = 'https://your-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### 3. Running Locally
Simply open `index.html` in your web browser or serve the workspace folder via a local static server (e.g. VS Code Live Server or `npx serve`).

---

## ☁️ Deployment Instructions

Because this marketplace is built with pure HTML5, CSS3, and Vanilla JavaScript, it can be hosted entirely for free using static web hosting providers:

### Cloudflare Pages
1. Push your code to a GitHub repository.
2. Log into Cloudflare Dashboard -> **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
3. Select your repository and keep default build settings (no build step required for static files).
4. Click **Save and Deploy**.

### GitHub Pages
1. Push your repository to GitHub.
2. Go to your repository **Settings -> Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** (`main` / `root`).
4. Your site will be live instantly!

---

## 🛡️ Features Included
- **Public Storefront**: Modern responsive grid with instant search and multi-criteria sorting (Newest, Most Downloaded, Highest Rated).
- **App Details Page**: Embedded YouTube video player, full description, file size specs, instant download counter, and interactive 1-to-5 star rating & review system.
- **Secure Download Counter**: Uses a PostgreSQL RPC function (`increment_download`) to securely increment download statistics without exposing dangerous table update privileges.
- **Protected Admin Dashboard**: Secured via Supabase Auth login to publish new apps, upload thumbnails/`.exe` files to Supabase Storage, edit application versions/links, or delete apps.
- **AdSense Compliant Ad Slots**: Neatly placed responsive 728x90 and 300x250 ad containers clearly separated from download action buttons.