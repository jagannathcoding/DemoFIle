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
VITE_SERVER_URL=http://localhost:5000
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

