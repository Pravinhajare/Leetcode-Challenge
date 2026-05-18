# Backend - Leetcode Challenge Tracker

Setup:

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.
2. Install dependencies: `npm install`.
3. Run Prisma migrate: `npm run prisma:migrate`.
4. Seed (optional): `npm run prisma:seed`.
5. Start dev server: `npm run dev`.

APIs:
- `POST /api/auth/register` - { name,email,password }
- `POST /api/auth/login` - { email,password }
- `GET /api/auth/me` - protected
- `POST /api/challenge/start` - { totalDays }
- `GET /api/challenge/current` - protected
- `POST /api/challenge/mark-day` - { date?, completed? }
- `GET /api/challenge/calendar` - protected
