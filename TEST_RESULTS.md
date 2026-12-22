# Verification
- npm ci succeeded with regenerated package lock.
- npm test: 6/6 tests passed using mock Sheets adapter, including valid brochure PDF, enquiry, owner request, invalid owner submissions, simulated storage failure, and blocked private static paths.
- Chromium desktop/mobile automated smoke tests passed: home buy/rent search, rental filters, favourites, property gallery/lightbox, prefilled enquiry/site visit, brochure PDF download, owner form, six-page navigation and mobile widths, no JavaScript exceptions. Forms used mock Sheets responses.
- Homepage, owner page and mobile rental catalogue visually checked. The images were downloaded to local assets; all references were checked.
- Apps Script syntax checked; Google, Meta, Gmail delivery and deployed Render/Pages were not tested with real accounts. Follow deployment guide.
