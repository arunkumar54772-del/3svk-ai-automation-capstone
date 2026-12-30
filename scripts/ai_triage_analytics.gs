/**
 * 3SVK Ecosystem Platform - Week 3
 * File: scripts/ai_triage_analytics.gs
 * Task ID: TSK-979B8DDD
 *
 * AI-Assisted Reply Classification, Approval Queue, Suppression & KPIs.
 */

const W3_CONFIG = Object.freeze({
  SHEET_APPROVAL_QUEUE: 'Approval_Queue',
  SHEET_SUPPRESSION_LIST: 'Suppression_List',
  SHEET_OPS_SUMMARY: 'Ops_Summary',
  SHEET_RUN_LOGS: 'Run_Logs',
  VALID_INTENTS: [
    'INTERESTED_DEMO',
    'SPONSOR_INQUIRY',
    'NOT_NOW',
    'UNSUBSCRIBE',
    'UNKNOWN'
  ],
  CONFIDENCE_THRESHOLD: 0.75
});

function ensureW3Sheets_(ss) {
  const schemas = {
    [W3_CONFIG.SHEET_APPROVAL_QUEUE]: [
      'Approval_ID', 'Timestamp', 'Company', 'Email_Masked', 'Domain',
      'Intent', 'Confidence', 'Source', 'Draft_Reply', 'Approval_Status', 'Notes'
    ],
    [W3_CONFIG.SHEET_SUPPRESSION_LIST]: [
      'Suppressed_Key', 'Type', 'Reason', 'Added_At', 'Source_Ref'
    ],
    [W3_CONFIG.SHEET_OPS_SUMMARY]: [
      'Metric', 'Value', 'Notes', 'Updated_At'
    ],
    [W3_CONFIG.SHEET_RUN_LOGS]: [
      'Run_ID', 'Timestamp', 'Stage', 'Status', 'Duration_Ms', 'Details'
    ]
  };

  Object.keys(schemas).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schemas[name]);
    }
  });
}

function appendRunLog_(ss, runId, stage, status, durationMs, details) {
  const sheet = ss.getSheetByName(W3_CONFIG.SHEET_RUN_LOGS);
  if (!sheet) return;
  sheet.appendRow([
    runId,
    new Date().toISOString(),
    stage,
    status,
    Number(durationMs) || 0,
    String(details || '').slice(0, 400)
  ]);
}

function maskEmailW3_(email) {
  const clean = String(email || '').trim().toLowerCase();
  const parts = clean.split('@');
  if (parts.length !== 2) return '***';
  return `${parts[0].slice(0, 2)}***@${parts[1]}`;
}

function getSuppressionSet_(ss) {
  const sheet = ss.getSheetByName(W3_CONFIG.SHEET_SUPPRESSION_LIST);
  const set = new Set();
  if (!sheet || sheet.getLastRow() < 2) return set;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues()
    .forEach((r) => {
      const k = String(r[0] || '').trim().toLowerCase();
      if (k) set.add(k);
    });
  return set;
}

function isSuppressed_(email, domain, supSet) {
  const e = String(email || '').trim().toLowerCase();
  const d = String(domain || '').trim().toLowerCase();
  return supSet.has(e) || (d && supSet.has(d));
}

function addSuppression_(ss, key, type, reason, sourceRef) {
  const sheet = ss.getSheetByName(W3_CONFIG.SHEET_SUPPRESSION_LIST);
  sheet.appendRow([
    String(key || '').trim().toLowerCase(),
    type,
    reason,
    new Date().toISOString(),
    sourceRef
  ]);
}

function deterministicFallbackClassifier_(replyText) {
  const t = String(replyText || '').toLowerCase();
  if (/unsubscribe|opt out|remove me|stop emailing/.test(t)) {
    return { intent: 'UNSUBSCRIBE', confidence: 0.96, next_action: 'SUPPRESS_IMMEDIATELY', source: 'FALLBACK' };
  }
  if (/sponsor|partnership|workshop/.test(t)) {
    return { intent: 'SPONSOR_INQUIRY', confidence: 0.85, next_action: 'QUEUE_FOR_APPROVAL', source: 'FALLBACK' };
  }
  if (/demo|interested|walkthrough|schedule|call/.test(t)) {
    return { intent: 'INTERESTED_DEMO', confidence: 0.88, next_action: 'QUEUE_FOR_APPROVAL', source: 'FALLBACK' };
  }
  if (/not now|next quarter|busy|later/.test(t)) {
    return { intent: 'NOT_NOW', confidence: 0.8, next_action: 'DEFER_FOLLOWUP', source: 'FALLBACK' };
  }
  return { intent: 'UNKNOWN', confidence: 0.45, next_action: 'QUEUE_FOR_APPROVAL', source: 'FALLBACK' };
}

function classifyReplyIntent(replyText, stats) {
  const props = PropertiesService.getScriptProperties();
  const apiUrl = (props.getProperty('LLM_API_URL') || '').trim();
  const apiKey = (props.getProperty('LLM_API_KEY') || '').trim();
  const model = (props.getProperty('LLM_MODEL') || 'gpt-4o-mini').trim();

  if (!apiUrl || !apiKey) {
    if (stats) stats.fallback_count = (stats.fallback_count || 0) + 1;
    return deterministicFallbackClassifier_(replyText);
  }

  try {
    const payload = {
      model,
      messages: [
        { role: 'system', content: 'Return strict JSON {"intent":"INTERESTED_DEMO|SPONSOR_INQUIRY|NOT_NOW|UNSUBSCRIBE|UNKNOWN","confidence":0.0,"next_action":"string"}' },
        { role: 'user', content: String(replyText || '').slice(0, 1000) }
      ],
      temperature: 0
    };
    const resp = UrlFetchApp.fetch(apiUrl, {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: `Bearer ${apiKey}` },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const parsed = JSON.parse(resp.getContentText());
    const content = JSON.parse(parsed.choices[0].message.content);
    if (!W3_CONFIG.VALID_INTENTS.includes(content.intent)) {
      throw new Error('Invalid intent');
    }
    if (stats) stats.llm_success = (stats.llm_success || 0) + 1;
    return {
      intent: content.intent,
      confidence: Number(content.confidence) || 0.5,
      next_action: String(content.next_action || 'QUEUE_FOR_APPROVAL'),
      source: 'LLM'
    };
  } catch (e) {
    if (stats) stats.fallback_count = (stats.fallback_count || 0) + 1;
    return deterministicFallbackClassifier_(replyText);
  }
}

function buildKpiSummary(stats) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureW3Sheets_(ss);
  const s = stats || { llm_success: 0, fallback_count: 0 };
  const totalClassified = (s.llm_success || 0) + (s.fallback_count || 0);
  const fallbackRate = totalClassified > 0 ? ((s.fallback_count / totalClassified) * 100).toFixed(1) + '%' : '0.0%';

  const props = PropertiesService.getScriptProperties();
  const dryRun = props.getProperty('DRY_RUN');
  const dryRunEnabled = dryRun === null || String(dryRun).toLowerCase() !== 'false';

  let quota = 'N/A';
  try { quota = MailApp.getRemainingDailyQuota(); } catch (e) {}

  const approvalRows = Math.max(ss.getSheetByName(W3_CONFIG.SHEET_APPROVAL_QUEUE).getLastRow() - 1, 0);
  const suppressedRows = Math.max(ss.getSheetByName(W3_CONFIG.SHEET_SUPPRESSION_LIST).getLastRow() - 1, 0);
  const now = new Date().toISOString();

  const rows = [
    ['Metric', 'Value', 'Notes', 'Updated_At'],
    ['Approval_Queue_Count', approvalRows, 'Pending/reviewed replies', now],
    ['Suppression_List_Count', suppressedRows, 'Blocked opt-outs & bounces', now],
    ['LLM_Fallback_Rate', fallbackRate, `llm=${s.llm_success || 0}; fallback=${s.fallback_count || 0}`, now],
    ['DRY_RUN_Enabled', String(dryRunEnabled), 'Safety guardrail', now],
    ['Mail_Daily_Quota_Remaining', quota, 'MailApp check', now]
  ];

  const sheet = ss.getSheetByName(W3_CONFIG.SHEET_OPS_SUMMARY);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 4).setValues(rows);
}

function runWeek3Pipeline() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  const runId = `W3-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
  const start = Date.now();
  const stats = { llm_success: 0, fallback_count: 0 };

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureW3Sheets_(ss);
    const supSet = getSuppressionSet_(ss);
    const appSheet = ss.getSheetByName(W3_CONFIG.SHEET_APPROVAL_QUEUE);

    const replies = [
      { company: 'Apex EdTech Labs', email: 'ops@apex-edtech.example', domain: 'apex-edtech.example', text: 'Interested in a demo next week' },
      { company: 'Kaveri Cloud MSME', email: 'founder@kaveri-cloud.example', domain: 'kaveri-cloud.example', text: 'We want to discuss workshop sponsorship' },
      { company: 'OptOut Corp', email: 'stop@optout.example', domain: 'optout.example', text: 'Please unsubscribe me from future emails' },
      { company: 'Buxar Tech College', email: 'cell@buxar-college.example', domain: 'buxar-college.example', text: 'Can you share more details later?' }
    ];

    let queuedForApproval = 0;
    let suppressedCount = 0;

    replies.forEach((r) => {
      if (isSuppressed_(r.email, r.domain, supSet)) {
        suppressedCount += 1;
        return;
      }
      const res = classifyReplyIntent(r.text, stats);
      if (res.intent === 'UNSUBSCRIBE') {
        addSuppression_(ss, r.email, 'EMAIL', 'UNSUBSCRIBE', runId);
        supSet.add(r.email.toLowerCase());
        suppressedCount += 1;
        return;
      }
      if (res.intent === 'INTERESTED_DEMO' || res.intent === 'SPONSOR_INQUIRY' || res.confidence < W3_CONFIG.CONFIDENCE_THRESHOLD) {
        appSheet.appendRow([
          `APR-${Utilities.getUuid().slice(0, 8).toUpperCase()}`,
          new Date().toISOString(),
          r.company,
          maskEmailW3_(r.email),
          r.domain,
          res.intent,
          res.confidence,
          res.source,
          `[DRAFT] Follow-up for ${res.intent}`,
          'PENDING_REVIEW',
          'Synthetic triage sample'
        ]);
        queuedForApproval += 1;
      }
    });

    buildKpiSummary(stats);
    appendRunLog_(
      ss,
      runId,
      'WEEK_3_TRIAGE',
      'SUCCESS',
      Date.now() - start,
      `processed=${replies.length}; approval_queued=${queuedForApproval}; suppressed=${suppressedCount}; fallbacks=${stats.fallback_count}`
    );

    return { runId, processed: replies.length, approvalQueued: queuedForApproval, suppressed: suppressedCount, stats };
  } catch (err) {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureW3Sheets_(ss);
    appendRunLog_(ss, runId, 'WEEK_3_TRIAGE', 'ERROR', Date.now() - start, err.message);
    throw err;
  } finally {
    lock.releaseLock();
  }
}
