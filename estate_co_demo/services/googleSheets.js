const { google } = require('googleapis');

const requiredVariables = [
  'GOOGLE_SHEET_ID',
  'GOOGLE_CLIENT_EMAIL',
  'GOOGLE_PRIVATE_KEY'
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(
      `Missing environment variable: ${variable}`
    );
  }
}

const auth = new google.auth.JWT({
  email: process.env.GOOGLE_CLIENT_EMAIL,

  key: process.env.GOOGLE_PRIVATE_KEY
    .replace(/\\n/g, '\n'),

  scopes: [
    'https://www.googleapis.com/auth/spreadsheets'
  ]
});

const sheets = google.sheets({
  version: 'v4',
  auth
});

async function appendToSheet(sheetName, row) {

  if (!['Leads', 'Enquiries'].includes(sheetName)) {
    throw new Error('Invalid sheet name');
  }

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,

    range: `'${sheetName}'!A1`,

    valueInputOption: 'RAW',

    insertDataOption: 'INSERT_ROWS',

    requestBody: {
      values: [row]
    }
  });

  return response.data;
}

module.exports = { appendToSheet };
