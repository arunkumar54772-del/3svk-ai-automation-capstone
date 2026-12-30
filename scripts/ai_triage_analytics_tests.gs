/**
 * 3SVK Ecosystem Platform - Week 3 Tests
 * File: scripts/ai_triage_analytics_tests.gs
 */

function w3Assert_(cond, msg) {
  if (!cond) throw new Error(`WEEK 3 TEST FAILED: ${msg}`);
}

function runWeek3Tests() {
  const stats = { llm_success: 0, fallback_count: 0 };

  const r1 = deterministicFallbackClassifier_('Can we schedule a demo?');
  w3Assert_(r1.intent === 'INTERESTED_DEMO', 'Demo intent failed');

  const r2 = deterministicFallbackClassifier_('Interested in workshop sponsorship');
  w3Assert_(r2.intent === 'SPONSOR_INQUIRY', 'Sponsor intent failed');

  const r3 = deterministicFallbackClassifier_('Not now, maybe next quarter');
  w3Assert_(r3.intent === 'NOT_NOW', 'Not now intent failed');

  const r4 = deterministicFallbackClassifier_('Please unsubscribe me');
  w3Assert_(r4.intent === 'UNSUBSCRIBE', 'Unsubscribe intent failed');

  const r5 = deterministicFallbackClassifier_('Hello there');
  w3Assert_(r5.intent === 'UNKNOWN', 'Unknown intent failed');

  const masked = maskEmailW3_('ops@apex-edtech.example');
  w3Assert_(masked === 'op***@apex-edtech.example', 'Email masking failed');

  const sup = new Set(['blocked@example.com']);
  w3Assert_(isSuppressed_('blocked@example.com', 'example.com', sup) === true, 'Suppression block failed');

  const res = classifyReplyIntent('Please unsubscribe', stats);
  w3Assert_(res.intent === 'UNSUBSCRIBE', 'Classifier wrapper failed');

  Logger.log('PASS: All Week 3 triage tests succeeded.');
  return { passed: 8 };
}
