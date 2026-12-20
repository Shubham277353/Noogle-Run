# ☁️ Noogle Run

Noogle Run is a full-stack cloud file management application that allows users to securely upload, organize, download, and share files through temporary sharing links.

Built as part of [The Odin Project](https://www.theodinproject.com/) Full Stack JavaScript curriculum.

## 🚀 Live Demo

**[Visit Noogle Run](https://noogle-run.onrender.com)**

> The application is hosted on Render's free tier, so the initial request may take longer after a period of inactivity.

## ✨ Features

### Authentication
- User registration and login
- Secure password hashing using bcrypt
- Session-based authentication using Passport.js
- Persistent sessions stored in PostgreSQL

### Folder Management
- Create, rename, and delete folders
- Organize uploaded files into folders
- Automatically delete associated files when removing a folder

### File Management
- Upload files using Multer
- Store files in private Supabase cloud storage
- View file metadata, including name, size, type, and upload date
- Download files using temporary signed URLs
- Delete files from cloud storage and the database
- Validate uploaded files using binary file signatures

### Folder Sharing
- Generate unique sharing links using cryptographically secure tokens
- Choose link validity of 1, 7, or 10 days
- Allow unauthenticated visitors to view and download shared files
- Automatically deny access after link expiration
- Invalidate previous sharing links when generating a new one
- Provide separate read-only views for shared content

### Security
- Resource-level authorization and ownership checks
- CSRF protection for state-changing requests
- Server-side input validation
- Private cloud storage with temporary signed URLs
- Secure production session cookies
- File type validation based on actual file contents

## 🛠️ Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend | EJS, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | Passport.js, Express Session, bcrypt |
| Session Storage | Prisma Session Store |
| Cloud Storage | Supabase Storage |
| File Handling | Multer, file-type |
| Validation | Express Validator |
| Security | csrf-sync, Node.js Crypto |
| Database Hosting | Neon |
| Application Hosting | Render |

## 🏗️ Architecture

```mermaid
flowchart TD
    A[Client Browser] --> B[Express Server]
    B --> C[Authentication and Authorization Middleware]
    C --> D[Controllers]
    D --> E[Prisma ORM]
    E --> F[(PostgreSQL - Neon)]
    D --> G[Supabase Storage]
    G --> H[Private File Bucket]
```

PostgreSQL stores user accounts, sessions, folder information, file metadata, storage paths, and sharing tokens.

Supabase Storage stores the actual uploaded files. This separation allows the application to manage file metadata independently from binary file storage.

## 📦 Installation

### Prerequisites

- Node.js 24
- npm
- PostgreSQL database
- Supabase account and project

### 1. Clone the repository

Clone this repository and navigate into the project directory.

```bash
cd noogle_run
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL=your_postgresql_connection_string
SECRET=your_session_secret
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
BASE_URL=http://localhost:3000
NODE_ENV=development
PORT=3000
```

Generate a secure session secret using:

```bash
openssl rand -hex 32
```

### 4. Configure Supabase Storage

Create a private storage bucket named:

```text
noogle-files
```

Add your Supabase project URL and secret key to the environment variables.

### 5. Set up the database

Apply the existing Prisma migrations:

```bash
npx prisma migrate deploy --config prisma7.config.js
```

Generate the Prisma Client:

```bash
npx prisma generate --config prisma7.config.js
```

### 6. Start the application

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 📚 Key Engineering Concepts

This project provided practical experience with:

- Authentication versus authorization
- Relational database design
- Database migrations and schema evolution
- Persistent session management
- Cloud object storage
- Temporary signed URLs
- Time-based access control
- Cryptographically secure token generation
- Asynchronous form submissions using the Fetch API
- Reusable Express middleware
- Cross-Site Request Forgery (CSRF) prevention
- Data consistency across independent storage systems
- Idempotent deletion operations
- Production deployment and environment configuration

## ⚠️ Architectural Considerations

Database records and uploaded files are maintained in separate systems.

To reduce inconsistencies, the application attempts to clean up uploaded objects when database insertion fails. During deletion, storage objects are removed before their database records, allowing failed database deletions to be retried.

These operations use compensating actions rather than distributed transactions.

## 🎓 Acknowledgements

- [The Odin Project](https://www.theodinproject.com/)
- [Prisma](https://www.prisma.io/)
- [Supabase](https://supabase.com/)
- [Express.js](https://expressjs.com/)

## 👨‍💻 Author

**Shubham Bhandari**

MCA Student | Full-Stack Web Developer

[GitHub Profile](https://github.com/Shubham277353)
