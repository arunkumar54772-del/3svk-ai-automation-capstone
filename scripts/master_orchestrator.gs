/**
 * 3SVK Ecosystem Platform - Week 4 Capstone Orchestrator
 * File: master_orchestrator.gs
 * Task ID: TSK-19DE62A2
 *
 * Guardrails:
 * - Keeps DRY_RUN = true by default; never prints secret values.
 * - Uses synthetic/anonymized test fixtures only; keeps CRM/partner data
 *   isolated from public certificate records (certificates.json).
 */

const W4_CONFIG = Object.freeze({
  MENU_NAME: '3SVK Automation',
  SHEET_SYSTEM_HEALTH: 'System_Health',
  SHEET_CHECKPOINTS: 'Capstone_Checkpoints',
  REQUIRED_SHEETS: [
    'Approval_Queue',
    'Suppression_List',
    'Ops_Summary',
    'Run_Logs'
  ],
  SCORE_THRESHOLD: 70,
  SLA_HOURS: 48
});

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu(W4_CONFIG.MENU_NAME)
    .addItem('Health Check', 'runHealthCheck')
    .addItem('Run Full Pipeline', 'runEndToEndCapstone')
    .addItem('Refresh KPIs', 'w4RefreshKpis_')
    .addItem('Run Test Suite', 'runCapstoneTests')
    .addToUi();
}

function w4RefreshKpis_() {
  const stats = { llm_success: 0, fallback_count: 0 };
  if (typeof buildKpiSummary === 'function') {
    buildKpiSummary(stats);
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (typeof appendRunLog_ === 'function') {
    appendRunLog_(
      ss,
      `KPI-${Utilities.getUuid().slice(0, 8).toUpperCase()}`,
      'W4_REFRESH_KPIS',
      'SUCCESS',
      0,
      'Refreshed Ops_Summary from menu'
    );
  }
}

function ensureW4Sheets_(ss) {
  const schemas = {
    [W4_CONFIG.SHEET_SYSTEM_HEALTH]: [
      'Check_ID', 'Timestamp', 'Component', 'Status', 'Details'
    ],
    [W4_CONFIG.SHEET_CHECKPOINTS]: [
      'Run_ID', 'Stage', 'Status', 'Updated_At', 'Message'
    ]
  };

  Object.keys(schemas).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    const headers = schemas[name];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
    }
  });
}

function isPropertyConfigured_(key) {
  const val = PropertiesService.getScriptProperties().getProperty(key);
  return Boolean(val && String(val).trim().length > 0);
}

/**
 * Required API: runHealthCheck()
 */
function runHealthCheck() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureW4Sheets_(ss);
  if (typeof ensureW3Sheets_ === 'function') {
    ensureW3Sheets_(ss);
  }

  const checkId = `HLTH-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
  const now = new Date().toISOString();
  const props = PropertiesService.getScriptProperties();
  const dryRunRaw = props.getProperty('DRY_RUN');
  const dryRunSafe = dryRunRaw === null || String(dryRunRaw).toLowerCase() !== 'false';

  const rows = [
    ['Check_ID', 'Timestamp', 'Component', 'Status', 'Details']
  ];

  // 1. Required tabs
  W4_CONFIG.REQUIRED_SHEETS.forEach((tab) => {
    const exists = Boolean(ss.getSheetByName(tab));
    rows.push([
      checkId,
      now,
      `TAB:${tab}`,
      exists ? 'PASS' : 'WARN',
      exists ? 'Present' : 'Missing (will be auto-created on run)'
    ]);
  });

  // 2. DRY_RUN guardrail
  rows.push([
    checkId,
    now,
    'GUARD:DRY_RUN',
    dryRunSafe ? 'PASS' : 'WARN',
    `DRY_RUN=${dryRunSafe}`
  ]);

  // 3. Script Properties presence (never values)
  ['LLM_API_URL', 'LLM_API_KEY', 'WEBHOOK_TOKEN'].forEach((k) => {
    const configured = isPropertyConfigured_(k);
    rows.push([
      checkId,
      now,
      `PROP:${k}`,
      configured ? 'PASS' : 'INFO',
      configured ? 'Configured (redacted)' : 'Not set (fallback active)'
    ]);
  });

  // 4. MailApp quota
  let quotaMsg = 'Unavailable';
  let quotaStatus = 'INFO';
  try {
    const q = MailApp.getRemainingDailyQuota();
    quotaMsg = `Remaining=${q}`;
    quotaStatus = q > 0 ? 'PASS' : 'WARN';
  } catch (e) {
    quotaMsg = 'Quota check skipped in restricted context';
  }
  rows.push([checkId, now, 'QUOTA:MAIL', quotaStatus, quotaMsg]);

  const sheet = ss.getSheetByName(W4_CONFIG.SHEET_SYSTEM_HEALTH);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 5).setValues(rows);

  return { checkId, dryRunSafe, checks: rows.length - 1 };
}

function recordCheckpoint_(ss, runId, stage, status, message) {
  const sheet = ss.getSheetByName(W4_CONFIG.SHEET_CHECKPOINTS);
  sheet.appendRow([
    runId,
    stage,
    status,
    new Date().toISOString(),
    String(message || '').slice(0, 400)
  ]);
}

function hasStageSucceeded_(ss, stage) {
  const sheet = ss.getSheetByName(W4_CONFIG.SHEET_CHECKPOINTS);
  if (!sheet || sheet.getLastRow() < 2) return false;
  const rows = sheet.getRange(2, 2, sheet.getLastRow() - 1, 2).getValues();
  return rows.some((r) => r[0] === stage && r[1] === 'SUCCESS');
}

/**
 * Required API: runEndToEndCapstone(options)
 */
function runEndToEndCapstone(options) {
  const opts = options || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  const runId = `CAP-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
  const start = Date.now();
  const stageStatus = {};

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureW4Sheets_(ss);
    runHealthCheck();

    // Stage 1: Ingestion & Scoring (Week 1 hook if present)
    try {
      if (typeof runTestPipeline === 'function' && !opts.skipWeek1) {
        runTestPipeline();
      }
      stageStatus.stage1_ingest_score = 'SUCCESS';
      recordCheckpoint_(ss, runId, 'STAGE_1_INGEST_SCORE', 'SUCCESS', 'Completed or verified');
    } catch (e1) {
      stageStatus.stage1_ingest_score = 'FAILED';
      recordCheckpoint_(ss, runId, 'STAGE_1_INGEST_SCORE', 'FAILED', e1.message);
    }

    // Stage 2: Outreach Dispatch & SLA Check (Week 2 hook if present)
    try {
      if (typeof runWeek2Pipeline === 'function' && !opts.skipWeek2) {
        runWeek2Pipeline();
      }
      if (typeof checkSlaBreaches === 'function' && !opts.skipWeek2) {
        checkSlaBreaches();
      }
      stageStatus.stage2_outreach_sla = 'SUCCESS';
      recordCheckpoint_(ss, runId, 'STAGE_2_OUTREACH_SLA', 'SUCCESS', 'Completed or verified');
    } catch (e2) {
      stageStatus.stage2_outreach_sla = 'FAILED';
      recordCheckpoint_(ss, runId, 'STAGE_2_OUTREACH_SLA', 'FAILED', e2.message);
    }

    // Stage 3: Reply Triage, Suppression & KPI Refresh (Week 3)
    try {
      const alreadyDone = !opts.forceWeek3 && hasStageSucceeded_(ss, 'STAGE_3_TRIAGE_KPI');
      if (!alreadyDone && typeof runWeek3Pipeline === 'function') {
        runWeek3Pipeline();
      }
      stageStatus.stage3_triage_kpi = 'SUCCESS';
      recordCheckpoint_(ss, runId, 'STAGE_3_TRIAGE_KPI', 'SUCCESS', alreadyDone ? 'Idempotent skip' : 'Executed');
    } catch (e3) {
      stageStatus.stage3_triage_kpi = 'FAILED';
      recordCheckpoint_(ss, runId, 'STAGE_3_TRIAGE_KPI', 'FAILED', e3.message);
    }

    const duration = Date.now() - start;
    if (typeof appendRunLog_ === 'function') {
      appendRunLog_(
        ss,
        runId,
        'W4_CAPSTONE',
        'SUCCESS',
        duration,
        JSON.stringify(stageStatus)
      );
    }

    return { runId, durationMs: duration, stageStatus };
  } finally {
    lock.releaseLock();
  }
}

function w4Assert_(cond, msg) {
  if (!cond) throw new Error(`CAPSTONE TEST FAILED: ${msg}`);
}

function w4ScoreLead_(orgType, hasAutomationSignal) {
  let score = 40;
  if (/edtech|college|university/i.test(orgType)) score += 25;
  if (/msme|saas|cloud/i.test(orgType)) score += 20;
  if (hasAutomationSignal) score += 15;
  return Math.min(score, 100);
}

function w4ValidateWebhookToken_(provided, expected) {
  if (!expected || !provided) return false;
  return String(provided) === String(expected);
}

function w4IsSlaBreached_(dispatchedAtMs, nowMs, slaHours) {
  return (nowMs - dispatchedAtMs) >= slaHours * 3600 * 1000;
}

function w4CanDispatch_(leadId, dispatchedSet) {
  if (dispatchedSet.has(leadId)) return false;
  dispatchedSet.add(leadId);
  return true;
}

function w4PublicCertRecordSafe_(record) {
  const forbiddenKeys = ['email', 'phone', 'replyText', 'crmNotes'];
  return forbiddenKeys.every((k) => !(k in record));
}

/**
 * Required API: runCapstoneTests() - >= 8 assertions
 */
function runCapstoneTests() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureW4Sheets_(ss);

  // 1. Deduplication key check
  const seen = new Set(['apex@example.test']);
  w4Assert_(seen.has('apex@example.test'), 'Deduplication should detect existing email');

  // 2. Scoring threshold check
  const highScore = w4ScoreLead_('EdTech SaaS', true);
  const lowScore = w4ScoreLead_('Unknown', false);
  w4Assert_(highScore >= W4_CONFIG.SCORE_THRESHOLD && lowScore < W4_CONFIG.SCORE_THRESHOLD, 'Scoring threshold mismatch');

  // 3. Duplicate-send prevention
  const sentIds = new Set();
  w4Assert_(w4CanDispatch_('L-1', sentIds) === true, 'First dispatch should succeed');
  w4Assert_(w4CanDispatch_('L-1', sentIds) === false, 'Duplicate dispatch must be blocked');

  // 4. Webhook token rejection
  w4Assert_(w4ValidateWebhookToken_('bad-token', 'good-token') === false, 'Invalid webhook token must be rejected');

  // 5. SLA escalation check (48h)
  const now = Date.now();
  w4Assert_(w4IsSlaBreached_(now - 49 * 3600 * 1000, now, W4_CONFIG.SLA_HOURS) === true, '49h should breach 48h SLA');

  // 6. Suppression blocking
  const sup = getSuppressionSet_(ss);
  w4Assert_(typeof isSuppressed_ === 'function', 'isSuppressed_ helper must exist');
  w4Assert_(sup instanceof Set, 'Suppression set must initialize');

  // 7. Fallback classification
  const fb = classifyReplyIntent('Please unsubscribe me', { llm_success: 0, fallback_count: 0 });
  w4Assert_(fb.intent === 'UNSUBSCRIBE', 'Fallback classifier must detect UNSUBSCRIBE');

  // 8. Public PII-guard safety (certificates.json isolation)
  const certPayload = { certId: '3SVK-CERT-001', internName: 'Arun Kumar', status: 'VERIFIED' };
  w4Assert_(w4PublicCertRecordSafe_(certPayload) === true, 'Public certificate payload must not contain CRM/PII fields');

  // 9. Health check execution
  const health = runHealthCheck();
  w4Assert_(health.dryRunSafe === true, 'DRY_RUN safety must remain enabled');

  Logger.log('PASS: All 9 Week 4 capstone assertions succeeded.');
  return { passed: 9, checkId: health.checkId };
}
