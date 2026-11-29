require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { randomUUID } = require('crypto');

const { appendToSheet } = require('./services/googleSheets');

const app = express();

const root = __dirname;
const port = process.env.PORT || 3000;

const pdf = path.join(
  root,
  'private',
  'sample-property-brochure.pdf'
);

app.use(cors());
app.use(express.json({ limit: '30kb' }));
app.use(express.static(path.join(root, 'public')));

const clean = (value, max = 500) =>
  typeof value === 'string'
    ? value.trim().slice(0, max)
    : '';

const phoneOK = (value) =>
  /^[6-9]\d{9}$/.test(value);

/**
 * Download brochure
 */
app.post('/api/brochure', async (req, res) => {
  try {
    const body = req.body || {};

    const name = clean(body.name, 100);
    const phone = clean(body.phone, 30);

    if (name.length < 2 || !phoneOK(phone)) {
      return res.status(400).json({
        message:
          'Enter a valid name and 10-digit Indian mobile number.'
      });
    }

    if (!fs.existsSync(pdf)) {
      return res.status(404).json({
        message: 'Brochure unavailable.'
      });
    }

    await appendToSheet('Leads', [
      randomUUID(),
      name,
      phone,
      'Brochure',
      new Date().toISOString(),
      'PENDING',
      'PENDING'
    ]);

    console.log('Lead saved to Google Sheets');

    return res.download(
      pdf,
      'Estate-Co-Sample-Brochure.pdf'
    );

  } catch (error) {
    console.error(
      'Lead storage failed:',
      error.message
    );

    return res.status(500).json({
      message: 'Unable to save your details. Please try again.'
    });
  }
});

/**
 * Enquiry submission
 */
app.post('/api/enquiry', async (req, res) => {
  try {
    const body = req.body || {};

    const enquiry = {
      name: clean(body.name, 100),
      phone: clean(body.phone, 30),
      email: clean(body.email, 150),
      address: clean(body.address, 250),
      property: clean(body.property, 160),
      message: clean(body.message, 1000)
    };

    if (
      enquiry.name.length < 2 ||
      !phoneOK(enquiry.phone) ||
      !enquiry.property
    ) {
      return res.status(400).json({
        message:
          'Enter a valid name, mobile number and property.'
      });
    }

    if (
      enquiry.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        enquiry.email
      )
    ) {
      return res.status(400).json({
        message: 'Enter a valid email.'
      });
    }

    await appendToSheet('Enquiries', [
      randomUUID(),
      enquiry.name,
      enquiry.phone,
      enquiry.email,
      enquiry.address,
      enquiry.property,
      enquiry.message,
      new Date().toISOString(),
      'PENDING',
      'PENDING'
    ]);

    console.log('Enquiry saved to Google Sheets');

    return res.json({
      message: 'Saved',
      whatsappText:
        `Hello, I am ${enquiry.name}. ` +
        `Interested in ${enquiry.property}. ` +
        `Mobile: ${enquiry.phone}. ` +
        `Email: ${enquiry.email || 'Not provided'}. ` +
        `Address: ${enquiry.address || 'Not provided'}. ` +
        `Message: ${enquiry.message || 'None'}`
    });

  } catch (error) {
    console.error(
      'Enquiry storage failed:',
      error.message
    );

    return res.status(500).json({
      message: 'Unable to save your enquiry. Please try again.'
    });
  }
});

/**
 * Health check
 */
app.get('/api/health', (_, res) => {
  res.json({
    status: 'ok',
    storage: 'google-sheets'
  });
});

/**
 * Start server
 */
app.listen(port, '0.0.0.0', () => {
  console.log(`Estate & Co. running on port ${port}`);
  console.log('Storage: Google Sheets');
});
