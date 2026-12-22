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

// Frontend stays on GitHub Pages. Render can also serve the same public pages safely.
const siteRoot = path.resolve(root, '..');
const origins = new Set([
  'https://areapropertyms.com', 'https://www.areapropertyms.com',
  'https://areapropertyms.github.io', 'https://area-5hm9.onrender.com',
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean)
]);
app.use(cors({origin(origin, callback) {
  const local = origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  callback(null, !origin || origins.has(origin) || !!local);
}}));
app.use(express.json({ limit: '30kb' }));
for (const folder of ['css', 'js', 'Image']) {
  app.use('/' + folder, express.static(path.join(siteRoot, folder)));
}
for (const file of ['index.html','properties.html','rentals.html','property.html','list-property.html','about.html']) {
  app.get('/' + file, (_, res) => res.sendFile(path.join(siteRoot, file)));
}
app.get('/', (_, res) => res.sendFile(path.join(siteRoot, 'index.html')));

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
      'AREA-Property-Brochure.pdf'
    );

  } catch (error) {
    console.error('Lead storage failed:', error.code || error.response?.status || error.name);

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
    console.error('Enquiry storage failed:', error.code || error.response?.status || error.name);

    return res.status(500).json({
      message: 'Unable to save your enquiry. Please try again.'
    });
  }
});

/**
 * Owner listing request — private lead, never directly publishes a property.
 */
app.post('/api/owner-request', async (req, res) => {
  const body = req.body || {};
  const record = {
    name: clean(body.name, 100), phone: clean(body.phone, 30),
    email: clean(body.email, 150), purpose: clean(body.purpose, 20),
    propertyType: clean(body.propertyType, 50),
    propertyAddress: clean(body.propertyAddress, 400),
    propertySize: clean(body.propertySize, 60),
    expectedPrice: clean(body.expectedPrice, 30),
    message: clean(body.message, 1000)
  };
  const types = ['Land / Plot','Apartment','Independent house','Villa','Commercial property','Other'];
  if (record.name.length < 2 || !phoneOK(record.phone) ||
      !['Sell','Rent'].includes(record.purpose) || !types.includes(record.propertyType) ||
      record.propertyAddress.length < 3 || body.consent !== true) {
    return res.status(400).json({message:'Enter valid contact and property details and agree to be contacted.'});
  }
  if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
    return res.status(400).json({message:'Enter a valid email address.'});
  }
  if (record.expectedPrice && (!/^\d+(\.\d{1,2})?$/.test(record.expectedPrice) ||
      Number(record.expectedPrice) > 10000000000)) {
    return res.status(400).json({message:'Enter a valid expected price, or leave it blank.'});
  }
  const id = randomUUID();
  try {
    await appendToSheet('OwnerRequests', [
      id, record.name, record.phone, record.email, record.purpose, record.propertyType,
      record.propertyAddress, record.propertySize, record.expectedPrice, record.message,
      new Date().toISOString(), 'New', 'PENDING', 'PENDING'
    ]);
    return res.status(201).json({message:'Request saved', id});
  } catch (error) {
    console.error('Owner request storage failed:', error.code || error.response?.status || error.name);
    return res.status(503).json({message:'Unable to save your listing request. Please try again.'});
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
if (require.main === module) app.listen(port, '0.0.0.0', () => {
  console.log(`AREA Property running on port ${port}`);
  console.log('Storage: Google Sheets');
});

module.exports = app;
