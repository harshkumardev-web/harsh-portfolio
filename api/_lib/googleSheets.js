import { JWT } from 'google-auth-library';
import { neutralizeFormula } from './validation.js';

export const SHEET_HEADERS = [
  'Lead ID',
  'Submission Date',
  'Submission Time',
  'Client Name',
  'Email',
  'Phone',
  'Company Name',
  'Interested Service',
  'Project Budget',
  'Project Timeline',
  'Message',
  'Lead Status',
  'Email Notification Status',
  'Source',
];

const SHEETS_BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

function quoteTab(tabName) {
  return `'${String(tabName).replace(/'/g, "''")}'`;
}

async function getAccessToken(config) {
  const client = new JWT({
    email: config.sheets.serviceAccountEmail,
    key: config.sheets.privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const tokenResult = await client.getAccessToken();
  const token = typeof tokenResult === 'string' ? tokenResult : tokenResult?.token;
  if (!token) {
    throw new Error('Failed to acquire Google Sheets access token');
  }
  return token;
}

async function sheetsRequest(url, token, options = {}, fetchImpl = fetch) {
  const response = await fetchImpl(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`Google Sheets API HTTP ${response.status}: ${errorBody.slice(0, 180)}`);
  }

  return response.json();
}

async function ensureTabAndHeaders(sheetId, tabName, token, fetchImpl) {
  const meta = await sheetsRequest(
    `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}?fields=sheets.properties.title`,
    token,
    { method: 'GET' },
    fetchImpl
  );

  const titles = (meta?.sheets || []).map((s) => s.properties?.title).filter(Boolean);
  if (!titles.includes(tabName)) {
    await sheetsRequest(
      `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}:batchUpdate`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({
          requests: [{ addSheet: { properties: { title: tabName } } }],
        }),
      },
      fetchImpl
    );
  }

  const headerRange = `${quoteTab(tabName)}!A1:N1`;
  const existingHeader = await sheetsRequest(
    `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(headerRange)}`,
    token,
    { method: 'GET' },
    fetchImpl
  );

  const row = existingHeader?.values?.[0] || [];
  if (row.length === 0) {
    await sheetsRequest(
      `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(headerRange)}?valueInputOption=RAW`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({ values: [SHEET_HEADERS] }),
      },
      fetchImpl
    );
  }
}

async function findRowByLeadId(sheetId, tabName, leadId, token, fetchImpl) {
  const range = `${quoteTab(tabName)}!A:A`;
  const data = await sheetsRequest(
    `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}`,
    token,
    { method: 'GET' },
    fetchImpl
  );

  const values = data?.values || [];
  for (let i = 1; i < values.length; i += 1) {
    if (values[i]?.[0] === leadId) {
      return i + 1; // 1-indexed sheet row
    }
  }
  return null;
}

function extractRowNumber(updatedRange) {
  const match = String(updatedRange || '').match(/![A-Z]+(\d+)(?::|$)/);
  return match ? Number(match[1]) : null;
}

export async function saveLeadToSheet(lead, config, fetchImpl = fetch) {
  const { sheetId, tabName } = config.sheets;
  const token = await getAccessToken(config);

  await ensureTabAndHeaders(sheetId, tabName, token, fetchImpl);

  const existingRow = await findRowByLeadId(sheetId, tabName, lead.leadId, token, fetchImpl);
  if (existingRow) {
    return { saved: true, duplicate: true, rowNumber: existingRow, token };
  }

  // With valueInputOption=RAW, values are stored literally (never evaluated as formulas).
  // neutralizeFormula adds an extra safeguard for optional fields that might later be exported.
  const rowValues = [
    lead.leadId,
    lead.submissionDate,
    lead.submissionTime,
    neutralizeFormula(lead.fullName),
    neutralizeFormula(lead.email),
    lead.phone, // Kept literal with RAW mode so "+91 ..." displays cleanly
    neutralizeFormula(lead.company || '—'),
    lead.service,
    neutralizeFormula(lead.budget || 'Not specified'),
    neutralizeFormula(lead.timeline || 'Not specified'),
    neutralizeFormula(lead.message),
    'New',
    lead.emailStatus || 'Pending',
    lead.source || 'Portfolio Website – Contact Form',
  ];

  const appendRange = `${quoteTab(tabName)}!A:N`;
  const result = await sheetsRequest(
    `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(appendRange)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({ values: [rowValues] }),
    },
    fetchImpl
  );

  return {
    saved: true,
    duplicate: false,
    rowNumber: extractRowNumber(result?.updates?.updatedRange),
    token,
  };
}

export async function updateEmailStatusInSheet(rowNumber, statusText, config, existingToken, fetchImpl = fetch) {
  if (!rowNumber) return false;
  const { sheetId, tabName } = config.sheets;
  const token = existingToken || (await getAccessToken(config));
  const cellRange = `${quoteTab(tabName)}!M${rowNumber}`;

  await sheetsRequest(
    `${SHEETS_BASE_URL}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(cellRange)}?valueInputOption=RAW`,
    token,
    {
      method: 'PUT',
      body: JSON.stringify({ values: [[statusText]] }),
    },
    fetchImpl
  );
  return true;
}
