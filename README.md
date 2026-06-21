# Cloud File Sharing Web App

A complete full-stack file sharing app built with React + Vite, Tailwind CSS, Node.js/Express, MongoDB, JWT auth, and Multer local uploads.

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

- Uploaded files are stored locally in `backend/uploads`.
- Shared links remain active until they expire or the source file is deleted.
- Password-protected shares require the password before preview or download.
- To use a cloud provider later, you can replace the Multer local storage layer with Cloudinary.

## Render Deployment

This repo is now set up to deploy on Render as a single `Web Service`:

- Render builds the Vite frontend.
- Express serves the built frontend in production.
- API and frontend run from the same domain, so deployment is simpler.

### Before You Deploy

- The app stores uploads in `backend/uploads`.
- On Render, local disk is ephemeral unless you attach a persistent disk.
- For reliable file storage in production, either:
  - add a Render persistent disk mounted for the backend service, or
  - switch uploads to Cloudinary later.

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
```

6. Deploy.

### After First Deploy

- Update `CLIENT_URL` in Render to your real Render app URL if needed.
- If you use local uploads, attach a persistent disk for the `backend/uploads` folder strategy or switch to cloud storage.

