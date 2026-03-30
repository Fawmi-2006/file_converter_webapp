# File Converter Website MVP

A production-ready MVP for file conversion built with Node.js, Express, EJS, and vanilla JavaScript.

## Why MongoDB is not included in this MVP

MongoDB is **not required** for this first release because all core conversion features are stateless and request-based:

- Upload file
- Validate
- Convert
- Return secure short-lived download link
- Auto-clean temporary files

Adding a database now would increase operational complexity without improving the core conversion flow. The code is structured so MongoDB can be added later for users, quotas, billing, and analytics without major refactoring.

## Architecture

- **MVC-style separation**
  - `src/routes`: API and page routes
  - `src/controllers`: Request/response handlers
  - `src/services`: Conversion logic, cleanup scheduler, download token store
  - `src/middlewares`: Upload handling, validation, rate limiting, centralized errors
  - `src/utils`: Reusable file/process/archive helpers
  - `src/views` + `src/public`: EJS UI + CSS/JS frontend
- **Security-first middleware**
  - `helmet` for secure headers
  - `express-rate-limit` with separate conversion and download limits
  - strict file size, extension, MIME, and file signature validation
  - safe filenames with UUID collision prevention
- **Operational cleanup**
  - automatic deletion of stale files in `uploads/` and `converted/`
  - short-lived tokenized download links

## Features implemented

- Upload and convert through a responsive UI
- Supported conversions:
  - JPG/JPEG/PNG/WEBP -> PDF
  - PDF -> PNG (zip when multi-page)
  - JPG/JPEG/PNG/WEBP -> compressed output (low/medium/high)
  - PNG <-> JPG
  - WEBP <-> JPG/PNG
- Conversion result download via secure tokenized URL
- Drag-and-drop upload and progress/loading state
- Compression statistics (before/after size)
- Graceful JSON + page error handling
  - API routes return JSON errors
  - Browser routes render a dedicated error page

## Tech stack

- Node.js (>=18)
- Express.js
- JavaScript (no TypeScript)
- EJS + vanilla JS frontend
- Multer (uploads)
- Sharp (image conversion/compression)
- pdf-lib (image to PDF)
- poppler-utils (`pdftoppm`) for PDF to PNG
- archiver (zip for multi-page PDFs)
- dotenv, helmet, morgan, express-rate-limit, uuid, fs-extra

## Project structure

```text
.
├─ app.js
├─ server.js
├─ src/
│  ├─ config/
│  ├─ controllers/
│  ├─ middlewares/
│  ├─ routes/
│  ├─ services/
│  ├─ utils/
│  ├─ views/
│  └─ public/
├─ uploads/
└─ converted/
```

## Setup instructions

1. Install dependencies:

```bash
npm install
```

2. Copy env template:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Install system dependency for PDF -> PNG conversion:

- Ubuntu/Debian:

```bash
sudo apt-get update && sudo apt-get install -y poppler-utils
```

- Alpine:

```bash
apk add poppler-utils
```

- macOS:

```bash
brew install poppler
```

- Windows:
  - Install Poppler and ensure `pdftoppm` is available in PATH.

4. Run in development:

```bash
npm run dev
```

5. Run in production:

```bash
npm start
```

## Environment variables

See `.env.example`:

- `NODE_ENV`
- `PORT`
- `BASE_URL`
- `MAX_FILE_SIZE_MB`
- `TEMP_FILE_TTL_MINUTES`
- `CLEANUP_INTERVAL_MINUTES`
- `RATE_LIMIT_WINDOW_MINUTES`
- `RATE_LIMIT_MAX_REQUESTS`
- `TRUST_PROXY`

## How conversion works

1. Client uploads file to `/api/convert`.
2. Multer stores file in `uploads/` with sanitized unique name.
3. Validation middleware checks conversion type, extension, MIME, and quality options.
4. File signature middleware validates content bytes to block spoofed file uploads.
5. Service layer performs conversion:
   - Sharp for image transforms/compression
   - pdf-lib for image->PDF
   - `pdftoppm` for PDF->PNG
6. Converted output is saved to `converted/`.
7. API returns short-lived tokenized download URL.
8. Cleanup scheduler periodically removes stale files and expired tokens.

## Deployment notes (Render/Railway/VPS)

- Use Node 18+.
- Ensure `poppler-utils` is installed in the runtime image for PDF -> PNG.
- Set `TRUST_PROXY=1` behind reverse proxies/load balancers.
- Persisted storage is not required for this MVP due to temporary files and cleanup.
- Monitor CPU/RAM because image/PDF processing is compute-intensive.

## Future improvements

- User accounts and login
- Usage limits per free plan
- Stripe payment integration and premium tiers
- Background job queue (BullMQ/Redis) for large conversions
- Conversion history and analytics dashboard
- OCR and document conversion expansion
- Virus scanning on upload

## Monetization-focused next features

1. Accounts and authentication with email/social login
2. Free tier quotas (daily/monthly conversion caps)
3. Subscription billing (Stripe)
4. Premium conversion options (higher limits, batch jobs, priority queue)
5. Admin analytics (usage, revenue, conversion success rate)
