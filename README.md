# Cloud File Sharing Web App

A complete full-stack file sharing app built with React + Vite, Tailwind CSS, Node.js/Express, MongoDB, JWT auth, and Cloudinary-backed uploads.

## Features

- User signup/login with JWT and `bcrypt`
- Protected dashboard routes
- Drag and drop multiple file uploads
- File folders and categories
- Search, rename, delete, and share files
- Share links with expiry dates
- Password-protected shared files
- Previews for image, PDF, text, and video files
- Responsive Tailwind UI

## Project Structure

```text
.
|-- backend
|   |-- src
|   |   |-- config
|   |   |-- controllers
|   |   |-- middleware
|   |   |-- models
|   |   |-- routes
|   |   |-- utils
|   |   `-- server.js
|   `-- uploads
`-- frontend
    `-- src
```

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cloud-share
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
SHARE_ACCESS_SECRET=replace-with-another-long-random-secret
SHARE_ACCESS_EXPIRES_IN=15m
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=50
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

Start the backend:

```bash
npm run dev
```

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Update `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## 3. Open The App

Visit `http://localhost:5173`

## Notes

- New uploads are stored in Cloudinary.
- Shared links remain active until they expire or the source file is deleted.
- Password-protected shares require the password before preview or download.
- Older local-only file records may still show as missing until they are re-uploaded or deleted.

## Cloudinary Setup

Create a Cloudinary account and collect:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

## Render Deployment

This repo is now set up to deploy on Render as a single `Web Service`:

- Render builds the Vite frontend.
- Express serves the built frontend in production.
- API and frontend run from the same domain, so deployment is simpler.

### Before You Deploy

- New uploads use Cloudinary and are safe across redeploys.
- Existing database rows created from old local storage may still reference missing files.
- Re-upload or delete those stale records after deployment.

### Files Added For Render

- `render.yaml`

### Deploy Steps

1. Push your latest changes to GitHub.
2. In Render, choose `New +` -> `Blueprint`.
3. Select your GitHub repo.
4. Render will detect `render.yaml`.
5. Fill in these environment variables in Render:

```env
MONGODB_URI=your-mongodb-atlas-uri
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=7d
SHARE_ACCESS_SECRET=your-second-long-random-secret
SHARE_ACCESS_EXPIRES_IN=15m
CLIENT_URL=https://your-render-service.onrender.com
MAX_FILE_SIZE_MB=50
NODE_ENV=production
VITE_API_URL=/api
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

6. Deploy.

### After First Deploy

- Update `CLIENT_URL` in Render to your real Render app URL if needed.
- Re-upload any older local-only files you still need in production.
