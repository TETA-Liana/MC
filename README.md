# MamaLink — Maternal Care Connection Platform

MamaLink connects pregnant mothers with hospitals, midwives, and healthcare
providers: appointment booking, pregnancy tracking, emergency SOS, secure
messaging, medical records, and admin oversight — all in one platform.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, custom UI kit (shadcn-style)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** JWT + bcrypt
- **File Uploads:** Multer
- **Notifications:** Nodemailer (email)
- **Extras:** QR code generation (`qrcode`), PDF export (`pdfkit`), analytics charts (`recharts`)

## Project Structure

```
mamalink/
├── client/                 # Next.js frontend
│   ├── app/                # App Router pages (public, mother, hospital, admin)
│   ├── components/         # UI kit + layout shells
│   ├── lib/                # API client, auth context, utils
│   └── types/               # Shared TypeScript types
│
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/    # Route handlers / business logic
│   │   ├── routes/         # Express routers
│   │   ├── middleware/     # auth, upload, error handling
│   │   ├── utils/          # prisma client, jwt, email, qr, pdf, pregnancy calc
│   ├── prisma/
│   │   ├── schema.prisma   # All 9 data models
│   │   └── seed.js         # Creates a default admin account
│   └── uploads/            # Uploaded medical record files (created at runtime)
```

## 1. Prerequisites

- Node.js 18+
- PostgreSQL 14+ (local install or a hosted instance like Supabase/Neon/Railway)

## 2. Backend Setup (`/server`)

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL="postgresql://user:password@localhost:5432/mamalink?schema=public"
JWT_SECRET="a-long-random-string"
CLIENT_URL="http://localhost:3000"

# SMTP is optional in development — if left blank, emails are logged to the
# console instead of sent, so the app still works without a mail provider.
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="MamaLink <no-reply@mamalink.app>"
```

Create the database schema and generate the Prisma client:

```bash
npx prisma migrate dev --name init
npm run prisma:generate
```

Seed a default admin account (email: `admin@mamalink.app`, password: `Admin@12345` — change this after first login):

```bash
npm run seed
```

Start the API:

```bash
npm run dev
```

The API runs on `http://localhost:5000` by default. Health check: `GET /api/health`.

## 3. Frontend Setup (`/client`)

```bash
cd client
npm install
cp .env.local.example .env.local
```

`.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

## 4. Using the Platform

1. **Register a hospital** at `/register` (choose "Hospital / Provider"). The
   account stays `PENDING` until an admin approves it — log in to the admin
   panel and approve it under **Hospitals**.
2. **Register a mother** at `/register` (choose "Pregnant Mother"). She's active
   immediately, gets a maternal profile and a QR patient ID right away.
3. Log in as **admin** (`admin@mamalink.app` / `Admin@12345`) to approve the
   hospital, view analytics, manage users, and post announcements.
4. As the mother, link to the approved hospital from **My Pregnancy**, then
   book an appointment, chat with the hospital, or send an Emergency SOS.
5. As the hospital, manage appointment requests, upload medical records,
   respond to emergencies, and add doctors/midwives to your staff.

## 5. Core Features Implemented

**Mother Portal:** registration/login, maternal profile, pregnancy tracking
(due-date calculator + week progress bar), appointment booking & history,
care reminders, Emergency SOS (with geolocation), chat with provider, medical
records viewing + PDF export, patient QR code.

**Hospital Portal:** hospital registration (admin-gated), doctor/midwife
management, appointment requests (approve/reject/complete), medical record
uploads, emergency request response, dashboard with patient statistics.

**Admin Panel:** manage mothers & hospitals, approve/reject/suspend hospital
applications, activate/deactivate users, appointment monitoring, analytics
dashboard (registrations chart, appointment breakdown), system announcements.

**Extra features:** pregnancy week progress bar, due-date calculator (LMP + 280
days), QR code for patient identification, email appointment confirmations
(Nodemailer), hospital directory search, PDF export of medical records
(PDFKit).

## 6. API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user (mother or hospital) |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/mothers/profile` | Get mother profile |
| PUT | `/api/mothers/profile` | Update profile |
| GET | `/api/mothers/patients` | Hospital: list linked patients |
| GET | `/api/hospitals` | Public hospital directory (search) |
| GET | `/api/hospitals/:id` | Hospital detail + doctors |
| GET/PUT | `/api/hospitals/me` | Hospital: view/update own profile |
| GET | `/api/hospitals/me/stats` | Hospital dashboard statistics |
| POST/GET/PUT/DELETE | `/api/doctors` | Hospital: manage doctors |
| POST | `/api/appointments` | Book appointment |
| GET | `/api/appointments` | List appointments (role-scoped) |
| PATCH | `/api/appointments/:id` | Approve/reject/complete/cancel |
| POST | `/api/medical-records` | Hospital: upload record (multipart) |
| GET | `/api/medical-records` | List records |
| GET | `/api/medical-records/export/pdf` | Mother: export own records as PDF |
| GET | `/api/medical-records/export/pdf/:motherId` | Hospital/Admin: export a patient's records |
| POST | `/api/reminders` | Hospital/Admin: create care reminder |
| GET | `/api/reminders` | Mother: list reminders |
| POST | `/api/emergency` | Create SOS request |
| GET | `/api/emergency` | List emergencies (role-scoped) |
| PATCH | `/api/emergency/:id` | Acknowledge/resolve |
| POST | `/api/messages` | Send message |
| GET | `/api/messages` | List conversations |
| GET | `/api/messages/:userId` | Get conversation thread |
| GET | `/api/admin/analytics` | Platform analytics |
| GET | `/api/admin/mothers` \| `/api/admin/hospitals` | Admin lists |
| PATCH | `/api/admin/hospitals/:id/status` | Approve/reject/suspend hospital |
| PATCH | `/api/admin/users/:id/toggle-active` | Activate/deactivate user |
| POST/GET/DELETE | `/api/admin/announcements` | System announcements |

## 7. Design

- Primary: `#EC4899` (Pink) · Secondary: `#0EA5E9` (Sky Blue)
- Clean white cards with rounded corners, soft shadows, fully responsive layout
- Accessible form controls with visible focus states

## 8. Notes for Production

- Set a strong, random `JWT_SECRET`.
- Point `DATABASE_URL` at a managed Postgres instance.
- Configure real SMTP credentials to enable email delivery.
- Serve `server/uploads` from persistent storage (or swap in S3/Cloud Storage)
  in a multi-instance deployment.
- Run `npx prisma migrate deploy` in production instead of `migrate dev`.
