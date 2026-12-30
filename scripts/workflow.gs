/**
 * 3SVK Ecosystem Platform - Weeks 1 & 2
 * File: scripts/workflow.gs
 * Tasks: TSK-DCF9295F (Week 1), TSK-FACFFF7F (Week 2)
 *
 * Guardrails:
 * - DRY_RUN defaults to true via Script Properties (no live spam).
 * - Synthetic B2B data only; keeps CRM/partner data isolated from certificates.json.
 */

const W12_CONFIG = Object.freeze({
  RAW_LEADS: 'Raw_Sample_Leads',
  LEADS_MASTER: 'Leads_Master',
  CLEAN_LEADS: 'Clean_Leads',
  REVIEW_NEEDED: 'Review_Needed',
  OUTREACH_QUEUE: 'Outreach_Queue',
  ESCALATIONS: 'Escalations',
  WEBHOOK_LOG: 'Webhook_Log',
  RUN_LOGS: 'Run_Logs',
  SCORE_THRESHOLD: 70,
  SLA_HOURS: 48
});

function getW12Props_() {
  const props = PropertiesService.getScriptProperties();
  const dryRunRaw = props.getProperty('DRY_RUN');
  return {
    dryRun: dryRunRaw === null ? true : String(dryRunRaw).toLowerCase() !== 'false',
    webhookToken: (props.getProperty('WEBHOOK_TOKEN') || '').trim(),
    digestRecipient: (props.getProperty('DIGEST_EMAIL') || '').trim()
  };
}

function ensureW12Sheets_(ss) {
  const schemas = {
    [W12_CONFIG.RAW_LEADS]: ['Company', 'Contact', 'Email', 'Org_Type', 'Team_Size', 'Signal', 'Source'],
    [W12_CONFIG.LEADS_MASTER]: ['Lead_Key', 'Company', 'Email', 'Domain', 'Org_Type', 'Score', 'Tier', 'Status', 'Updated_At'],
    [W12_CONFIG.CLEAN_LEADS]: ['Lead_Key', 'Company', 'Email', 'Domain', 'Org_Type', 'Score', 'Tier', 'Status', 'Dispatched_At', 'Last_Event'],
    [W12_CONFIG.REVIEW_NEEDED]: ['Lead_Key', 'Company', 'Email', 'Reason', 'Logged_At'],
    [W12_CONFIG.OUTREACH_QUEUE]: ['Queue_ID', 'Lead_Key', 'Email_Masked', 'Template', 'Subject', 'Body_Preview', 'Mode', 'Status', 'Queued_At'],
    [W12_CONFIG.ESCALATIONS]: ['Escalation_ID', 'Lead_Key', 'Email_Masked', 'Hours_Elapsed', 'Reason', 'Escalated_At'],
    [W12_CONFIG.WEBHOOK_LOG]: ['Event_ID', 'Lead_Key', 'Event_Type', 'Auth_Status', 'Summary', 'Received_At'],
    [W12_CONFIG.RUN_LOGS]: ['Run_ID', 'Timestamp', 'Stage', 'Status', 'Duration_Ms', 'Details']
  };

  Object.keys(schemas).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schemas[name]);
    }
  });
}

function normalizeCompany_(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeEmail_(email) {
  return String(email || '').trim().toLowerCase();
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function extractRootDomain_(email) {
  const idx = email.indexOf('@');
  if (idx === -1) return '';
  const parts = email.slice(idx + 1).split('.');
  return parts.length >= 2 ? parts.slice(-2).join('.') : parts[0];
}

function maskLeadEmail_(email) {
  const parts = normalizeEmail_(email).split('@');
  if (parts.length !== 2) return '***';
  return `${parts[0].slice(0, 2)}***@${parts[1]}`;
}

function scoreLead_(row) {
  let score = 35;
  const org = String(row.orgType || '').toLowerCase();
  const team = Number(row.teamSize) || 0;
  const signal = String(row.signal || '').toLowerCase();

  if (/edtech|college|university|institute/.test(org)) score += 25;
  else if (/msme|saas|cloud|startup/.test(org)) score += 20;

  if (team >= 50) score += 15;
  else if (team >= 10) score += 10;

  if (/automation|workflow|audit|workshop|sponsor|api/.test(signal)) score += 20;
  score = Math.min(score, 100);

  let tier = 'Partner_Referral';
  if (/sponsor|workshop|grant/.test(signal)) tier = 'Workshop_Sponsor';
  else if (score >= W12_CONFIG.SCORE_THRESHOLD) tier = 'Workflow_Audit';

  return { score, tier };
}

function buildTemplate_(tier, company) {
  if (tier === 'Workshop_Sponsor') {
    return {
      template: 'Workshop_Sponsor',
      subject: `3SVK Technical Workshop & Partner Brief — ${company}`,
      body: `Hi ${company} team, sharing our synthetic-safe workshop partner brief and automation overview.`
    };
  }
  if (tier === 'Workflow_Audit') {
    return {
      template: 'Workflow_Audit',
      subject: `Workflow Automation Audit Overview — ${company}`,
      body: `Hi ${company} team, outlining a structured triage and SLA workflow audit for your ops stack.`
    };
  }
  return {
    template: 'Partner_Referral',
    subject: `Ecosystem Partner Touchpoint — ${company}`,
    body: `Hi ${company} team, connecting regarding non-PII ecosystem collaboration.`
  };
}

function seedSyntheticRawLeads_(sheet) {
  if (sheet.getLastRow() > 1) return;
  const samples = [
    ['apex edtech labs', 'ops', 'ops@apex-edtech.example', 'EdTech', 120, 'workflow automation audit', 'SEED'],
    ['kaveri cloud msme', 'founder', 'founder@kaveri-cloud.example', 'MSME SaaS', 35, 'workshop sponsor inquiry', 'SEED'],
    ['buxar tech college', 'cell', 'cell@buxar-college.example', 'College', 250, 'student api workshop', 'SEED'],
    ['invalid lead', 'na', 'bad-email', 'MSME', 5, 'none', 'SEED'],
    ['apex edtech labs', 'ops', 'ops@apex-edtech.example', 'EdTech', 120, 'workflow automation audit', 'DUP_SEED']
  ];
  samples.forEach((r) => sheet.appendRow(r));
}

function runTestPipeline() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  const runId = `W1-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
  const start = Date.now();

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureW12Sheets_(ss);

    const rawSheet = ss.getSheetByName(W12_CONFIG.RAW_LEADS);
    seedSyntheticRawLeads_(rawSheet);

    const masterSheet = ss.getSheetByName(W12_CONFIG.LEADS_MASTER);
    const cleanSheet = ss.getSheetByName(W12_CONFIG.CLEAN_LEADS);
    const reviewSheet = ss.getSheetByName(W12_CONFIG.REVIEW_NEEDED);

    const existingKeys = new Set();
    if (masterSheet.getLastRow() > 1) {
      masterSheet.getRange(2, 1, masterSheet.getLastRow() - 1, 1).getValues()
        .forEach((r) => existingKeys.add(String(r[0] || '').toLowerCase()));
    }

    const rawRows = rawSheet.getLastRow() > 1
      ? rawSheet.getRange(2, 1, rawSheet.getLastRow() - 1, 7).getValues()
      : [];

    let cleanAdded = 0;
    let reviewAdded = 0;

    rawRows.forEach((r) => {
      const company = normalizeCompany_(r[0]);
      const email = normalizeEmail_(r[2]);
      const orgType = String(r[3] || '').trim();
      const teamSize = Number(r[4]) || 0;
      const signal = String(r[5] || '').trim();
      const domain = extractRootDomain_(email);
      const leadKey = `${email || domain}|${company.toLowerCase()}`;

      if (!company || !isValidEmail_(email)) {
        reviewSheet.appendRow([leadKey, company, email, 'INVALID_EMAIL_OR_COMPANY', new Date().toISOString()]);
        reviewAdded += 1;
        return;
      }

      if (existingKeys.has(leadKey)) {
        reviewSheet.appendRow([leadKey, company, email, 'DUPLICATE_LEAD_KEY', new Date().toISOString()]);
        reviewAdded += 1;
        return;
      }

      const { score, tier } = scoreLead_({ orgType, teamSize, signal });
      const now = new Date().toISOString();
      masterSheet.appendRow([leadKey, company, email, domain, orgType, score, tier, 'NEW', now]);
      cleanSheet.appendRow([leadKey, company, email, domain, orgType, score, tier, 'NEW', '', '']);
      existingKeys.add(leadKey);
      cleanAdded += 1;
    });

    if (typeof appendRunLog_ === 'function') {
      appendRunLog_(ss, runId, 'WEEK_1_ENRICH', 'SUCCESS', Date.now() - start, `clean=${cleanAdded}; review=${reviewAdded}`);
    }
    return { runId, cleanAdded, reviewAdded };
  } finally {
    lock.releaseLock();
  }
}

function runWeek2Pipeline() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  const runId = `W2-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
  const start = Date.now();

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureW12Sheets_(ss);
    const props = getW12Props_();
    const cleanSheet = ss.getSheetByName(W12_CONFIG.CLEAN_LEADS);
    const queueSheet = ss.getSheetByName(W12_CONFIG.OUTREACH_QUEUE);

    if (cleanSheet.getLastRow() < 2) return { runId, queued: 0 };

    const range = cleanSheet.getRange(2, 1, cleanSheet.getLastRow() - 1, 10);
    const values = range.getValues();
    let queued = 0;

    values.forEach((row) => {
      const leadKey = row[0];
      const company = row[1];
      const email = row[2];
      const score = Number(row[5]) || 0;
      const tier = row[6] || 'Partner_Referral';
      const status = String(row[7] || 'NEW');

      if (score >= W12_CONFIG.SCORE_THRESHOLD && status === 'NEW') {
        const tpl = buildTemplate_(tier, company);
        const qId = `Q-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
        queueSheet.appendRow([
          qId,
          leadKey,
          maskLeadEmail_(email),
          tpl.template,
          tpl.subject,
          tpl.body,
          props.dryRun ? 'DRY_RUN' : 'LIVE',
          'DISPATCHED',
          new Date().toISOString()
        ]);
        row[7] = 'DISPATCHED';
        row[8] = new Date().toISOString();
        queued += 1;
      }
    });

    range.setValues(values);
    if (typeof appendRunLog_ === 'function') {
      appendRunLog_(ss, runId, 'WEEK_2_OUTREACH', 'SUCCESS', Date.now() - start, `queued=${queued}; dry_run=${props.dryRun}`);
    }
    return { runId, queued };
  } finally {
    lock.releaseLock();
  }
}

function checkSlaBreaches() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureW12Sheets_(ss);
  const cleanSheet = ss.getSheetByName(W12_CONFIG.CLEAN_LEADS);
  const escSheet = ss.getSheetByName(W12_CONFIG.ESCALATIONS);
  if (cleanSheet.getLastRow() < 2) return { escalated: 0 };

  const range = cleanSheet.getRange(2, 1, cleanSheet.getLastRow() - 1, 10);
  const values = range.getValues();
  const nowMs = Date.now();
  let escalated = 0;

  values.forEach((row) => {
    const status = String(row[7] || '');
    const dispatchedMs = Date.parse(row[8] || '');
    if (status === 'DISPATCHED' && isFinite(dispatchedMs)) {
      const hours = (nowMs - dispatchedMs) / 3600000;
      if (hours >= W12_CONFIG.SLA_HOURS) {
        escSheet.appendRow([
          `ESC-${Utilities.getUuid().slice(0, 8).toUpperCase()}`,
          row[0],
          maskLeadEmail_(row[2]),
          hours.toFixed(1),
          'SLA_48H_NO_REPLY',
          new Date().toISOString()
        ]);
        row[7] = 'ESCALATED';
        escalated += 1;
      }
    }
  });

  range.setValues(values);
  return { escalated };
}

function doPost(e) {
  const props = getW12Props_();
  const providedToken = e && e.parameter ? String(e.parameter.token || '') : '';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureW12Sheets_(ss);
  const logSheet = ss.getSheetByName(W12_CONFIG.WEBHOOK_LOG);
  const eventId = `WH-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;

  if (!props.webhookToken || providedToken !== props.webhookToken) {
    logSheet.appendRow([eventId, '', 'AUTH_FAIL', 'REJECTED', 'Invalid or missing token', new Date().toISOString()]);
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'UNAUTHORIZED' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  let payload = {};
  try {
    payload = e && e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {};
  } catch (err) {
    logSheet.appendRow([eventId, '', 'PARSE_FAIL', 'REJECTED', 'Malformed JSON', new Date().toISOString()]);
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'BAD_JSON' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const leadKey = String(payload.lead_key || '');
  const eventType = String(payload.event || 'STATUS_UPDATE').toUpperCase();
  logSheet.appendRow([eventId, leadKey, eventType, 'ACCEPTED', `event=${eventType}`, new Date().toISOString()]);

  return ContentService.createTextOutput(JSON.stringify({ ok: true, eventId }))
    .setMimeType(ContentService.MimeType.JSON);
}
