# AREA Property — upgraded website (v2)
Frontend: GitHub Pages / areapropertyms.com. Backend: existing Render Node.js service. Storage: Google Sheets. No database, login or self-publishing portal.

## 1. Before deployment (important)
- Back up the existing GitHub repository and Google Sheet. The uploaded source contained old customer JSON files under estate_co_demo/data and a Pages workflow publishing the entire repo. This version excludes them and stages public files only. If real contact data or the private brochure was previously published/committed, remove exposed files from the remote/current Pages build immediately, review Git history and access, and handle any necessary privacy/security remediation. Removing files in a new commit does not erase old Git history. Keep a private backup before deleting anything.
- The ZIP intentionally does NOT contain the old JSON data, old JSON-based cron service, credentials, or node_modules. Use it as the new repository contents; avoid blindly overlaying it on a folder that still contains obsolete files. Keep your private PDF and backups in appropriate storage.
- Included sales/rental examples and stock images are illustrative. Before making the update live, set showSampleListings to false in js/config.js, or replace each sample with verified owner facts and actual photographs, then set sample:false. Existing client logos were preserved; confirm permission and accuracy before publication. Replace the sample brochure with the client's real PDF when available.

## 2. Update Google Sheets
Keep the existing GOOGLE_SHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY on Render.
Verify existing tab row 1 headers match the following (preserve existing rows):
Leads:
ID | Name | Phone | Source | CreatedAt | EmailStatus | WhatsAppStatus
Enquiries:
ID | Name | Phone | Email | Address | Property | Message | CreatedAt | EmailStatus | WhatsAppStatus

Add a tab called **OwnerRequests** (capitalization matters); paste the following tab-separated line into A1:
```tsv
ID	Name	Phone	Email	ListingPurpose	PropertyType	PropertyAddress	PropertySize	ExpectedPrice	AdditionalDetails	CreatedAt	Status	EmailStatus	WhatsAppStatus
```
The service account already has Editor access to the spreadsheet, so no new key or Cloud project is needed. Keep spreadsheet access Restricted. Owner requests are marked New, PENDING, PENDING. Change Status manually as you contact/review each owner; do not sort while reports run.

## 3. Local preview
Use Node 20+ (prefer current LTS). Open the repository in VS Code.
```powershell
cd estate_co_demo
npm ci
```
Copy .env.example to .env and fill the same Google credentials (never commit .env). Run npm start and open http://localhost:3000.
The API serves explicitly approved pages/assets for local testing; do not use Live Server for submitting forms because its port has no API.
Run npm test to use the mocked Sheets adapter, no real customer submissions.

## 4. GitHub and Render
1. Update local repo files with this ZIP. Remove obsolete estate_co_demo/data, estate_co_demo/scripts, estate_co_demo/services/dailyReports.js, estate_co_demo/properties.js from Git tracking after backing them up privately. Do not copy node_modules or .env.
2. In PowerShell from the repo root: git status; git add -A; git diff --cached --stat; inspect staged files for private data; git commit -m "Add rental listings and owner requests"; git push origin main.
3. Render: retain service root directory estate_co_demo, Build Command npm ci, Start Command npm start. Existing Render env vars stay unchanged. The API base in js/config.js is the provided Render URL https://area-5hm9.onrender.com; change only if your actual backend changed. Optional ALLOWED_ORIGINS is a comma-separated list of other exact origins.
4. Deploy Render FIRST (or wait for it to finish), then verify https://area-5hm9.onrender.com/api/health, then ensure GitHub Pages Actions succeeds. Workflow stages public HTML, CSS, JS, Image and CNAME only.
5. Open https://areapropertyms.com, hard-refresh. Submit test brochure, sales/rental enquiry and owner request; verify the spreadsheet tabs and confirm WhatsApp continuation. Delete test records manually only after identifying them.

## 5. Add a verified property
- Buy: edit js/properties.js. Duplicate an object in PROPERTIES, give it a globally unique id, set name/type/location/price/priceLabel/area/status/description/features/images. Use status Available or Sold. Set sample:false only for a verified listing.
- Rent: edit js/rentals.js. Duplicate an object in RENTALS, unique id, type, location, monthly price as number, priceLabel, area, bedrooms/bathrooms, furnishing, deposit, maintenance, availableFrom, status (Available or Rented), description/features/images. Set sample:false for real data.
- Add owner-approved photos under Image/; use paths like Image/my-property/01.jpg. Avoid spaces or punctuation in filenames. Cards, filters, detail page and enquiry dropdown populate automatically from the data. No extra HTML is required. OwnerRequests never publishes listings automatically.
- Favourite properties stored only in visitor browser localStorage, not in Sheets.
- The map link opens the general locality, not a verified pin. Site visit form requests a callback, not a confirmed appointment.

## 6. Daily reporting (optional but previously requested)
Apps Script runs independently of sleeping Render. See google-apps-script/SETUP.md. Review previous triggers first to prevent duplicates. Email gets three new-record JSON attachments, WhatsApp gets counts via approved Meta template. Delivery credentials not included; no real notifications have been sent in testing.

## 7. Production checklist
- Use actual properties/brochure; if none, disable samples through config.
- Confirm the public WhatsApp business number in js/config.js.
- Update privacy notice, consent and retention policy with the business's actual practices.
- Consider server-side anti-spam/rate limiting and monitoring for a public lead form. Basic validation and CORS do not block direct automated API requests.
- The server returns success only after Google Sheets acknowledges writes. Repeated form submissions may create separate rows; exactly-once submission/delivery is not guaranteed.
- No live Google Sheets, Meta or Gmail credentials were used during build. API tests use a mocked adapter. Google Apps Script requires live setup and testing by the account owner.
