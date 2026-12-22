# Daily AREA report at approximately 6 PM IST
1. Open the existing spreadsheet > Extensions > Apps Script. Back up any existing code and confirm existing columns match AREA_HEADERS in Code.gs. If the old Apps Script has an active daily report trigger, disable ONLY that earlier report trigger to prevent duplicate sends. Do not remove unrelated automations.
2. Paste the included Code.gs into the editor. Set the timezone to Asia/Kolkata in Project Settings. Run setupAREA manually and authorize permissions. It validates headers, creates missing tabs, stores the spreadsheet ID, and installs one daily trigger. No Web app deployment is required: Render already uses Google Sheets API directly.
3. Project Settings > Script Properties:
- REPORT_EMAIL: approved admin email
- WA_ACCESS_TOKEN: Meta Cloud API token
- WA_PHONE_NUMBER_ID: business phone number ID
- WA_RECIPIENT: opted-in admin WhatsApp recipient (international digits)
- WA_GRAPH_VERSION: supported Graph API version from Meta account
- WA_TEMPLATE_NAME: area_daily_report (or equivalent approved template)
- WA_TEMPLATE_LANGUAGE: en_US (or matching approved locale)
4. Submit a WhatsApp template with four positional body parameters and no header:
   AREA report for {{1}}: {{2}} new brochure leads, {{3}} new enquiries and {{4}} new owner requests. Please refer to the restricted spreadsheet or email for contact details.
   Obtain Meta approval and recipient opt-in. Charges may apply. No visitor contact data is shared with WhatsApp by this reporting automation.
5. Run sendAreaReports manually with test records only; check email attachments (leads.json, enquiries.json, ownerRequests.json), WhatsApp counts, and channel status cells. Run again; already SENT entries should be skipped. Empty/legacy rows without PENDING are NOT included; mark them PENDING only if you intentionally want to send them.
6. Apps Script triggers are approximate. Failed channels retain their PENDING rows for next run or a manual retry. Status marks provider acceptance, not final receipt. Exactly-once delivery is not possible: crashes after external send but before status update may repeat records. Avoid changing/sorting sheet rows while reports process. Do not configure both the previous and new report schedules.
