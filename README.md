# AI Notes

A full-stack notes app built with the MERN stack. Users sign up, log in, and manage their own private notes with optional file attachments. An AI "Summarize" feature is in progress.

## Features

- Sign up and log in with email and password (passwords hashed with bcrypt)
- JWT authentication, so each user sees only their own notes
- Create, read, update and delete notes
- Attach a file to a note (PDF, TXT, PNG or JPG, up to 5 MB)
- Files are removed from disk when their note is deleted
- Stay logged in after a page refresh
- Clear error messages for bad input, wrong passwords, oversized or wrong-type files, and an unreachable server

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| File upload | Multer (disk storage) |

## Project structure

```
ai-notes/
├── client/              React app (Vite)
│   └── src/App.jsx      login/signup screens and notes UI
└── server/
    ├── index.js         Express API, models, auth, upload
    ├── uploads/         uploaded files (git-ignored)
    └── .env             secrets (git-ignored)
```

## Getting started

### Prerequisites

- Node.js 18 or newer
- A free MongoDB Atlas cluster and its connection string

### 1. Clone and install

```bash
git clone https://github.com/YOUR-USERNAME/ai-notes.git
cd ai-notes

cd server
npm install

cd ../client
npm install
```

### 2. Configure the server

Create `server/.env`:

```
MONGODB_URI=mongodb+srv://shagunnichant93_db_user:73MEBbazRfUYiWM3@cluster0.yigpnji.mongodb.net/ainotes?retryWrites=true&w=majority
JWT_SECRET=84843f1a27dc1ac5c51aa4fcf916bb40566f8be9483785e256285f2f94fadab8
PORT=5000
```

Never commit `.env`. The server stops at startup with a clear message if `JWT_SECRET` is missing.

### 3. Run the app

Use two terminals.

```bash
cd server
node index.js
```

```bash
cd client
npm run dev
```

Open http://localhost:5173.

- Live app: https://ai-notes-nine-xi.vercel.app/
- API: https://rag-chatbot-app-w3l2.onrender.com/health

## API

Base URL: `http://localhost:5000`

### Auth

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| POST | `/api/auth/register` | `{ "email", "password" }` (password 6+ characters) | `{ token, email }` |
| POST | `/api/auth/login` | `{ "email", "password" }` | `{ token, email }` |

### Notes (require header `Authorization: Bearer <token>`)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/api/notes` | none | List your notes, newest first |
| POST | `/api/notes` | form-data: `text`, optional `file` | Create a note |
| PUT | `/api/notes/:id` | `{ "text" }` | Edit your note |
| DELETE | `/api/notes/:id` | none | Delete your note and its file |

Uploaded files are served from `/uploads/<filename>`.

### Example

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"secret123"}'

# Create a note with a file (replace TOKEN)
curl -X POST http://localhost:5000/api/notes \
  -H "Authorization: Bearer TOKEN" \
  -F "text=My first note" -F "file=@test.txt"
```

## Testing

The app was tested manually at two levels:

- **API with curl:** register and login (valid, duplicate, wrong password), token protection (missing, fake, tampered), CRUD, validation and error cases, upload type and size limits, and cleanup of files on delete.
- **Browser:** signup, login, logout, refresh persistence, adding notes with and without files, deleting, and server-down behavior.

Key security check: a second user cannot list, edit or delete another user's notes (the API returns `Note not found`).

## Security notes

- Passwords are stored only as bcrypt hashes.
- Every notes query is filtered by the logged-in user's id.
- Secrets live in `.env`, which is git-ignored.
- Known limitation: files in `/uploads` are served publicly to anyone who knows the exact URL.

## Roadmap

- [x] Express API with MongoDB Atlas
- [x] React frontend
- [x] File upload
- [x] JWT signup and login with per-user notes
- [ ] AI Summarize button (server calls an LLM API, so the key never reaches the browser)
- [ ] Deployment (backend on Render, frontend on Vercel)
- [ ] Cloud file storage, since free hosting wipes local files on restart

## What I learned

- Designing a REST API and modelling data with Mongoose
- Password hashing and stateless JWT authentication
- Protecting routes with middleware and scoping data per user
- Handling multipart file uploads safely (type and size limits, cleanup)
- Connecting a React frontend to a secured API and storing the token in the browser
