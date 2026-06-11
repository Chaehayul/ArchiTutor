# ArchiTutor

건축사 시험 학습 계획, 문제 풀이, 성취도 분석과 AI 학습 인사이트를 제공하는 React 애플리케이션입니다.

## Tech Stack

- React 19, TypeScript, Vite
- Tailwind CSS
- Firebase Authentication, Cloud Firestore
- Recharts, Lucide React
- Google Gemini API
- Vercel Functions

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the Gemini API key

Copy `.env.example` to `.env.local` and set the key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Run the frontend

```bash
npm run dev
```

The Vite development server runs the frontend only. AI insight requests use a
local fallback unless the `/api/study-insight` Vercel Function is available.

## Production Build

```bash
npm run build
```

The output is generated in `dist`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Add `GEMINI_API_KEY` in Project Settings > Environment Variables.
4. Deploy the project.
5. Add the generated `*.vercel.app` domain to Firebase Authentication's
   authorized domains.

The Gemini key is read only by `api/study-insight.ts` and is not bundled into
the browser application.
