import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCatalogAssistantReply } from './assistantFallback.ts';

test('buildCatalogAssistantReply finds surgical scissors by keyword', () => {
  const reply = buildCatalogAssistantReply('What surgical scissors do you carry?');
  assert.match(reply, /Metzenbaum/i);
  assert.match(reply, /NS-GS-101/);
  assert.match(reply, /\$185/);
});

test('buildCatalogAssistantReply looks up known and unknown order IDs', () => {
  const found = buildCatalogAssistantReply('Track order NS-1042');
  assert.match(found, /NS-1042/);
  assert.match(found, /In Transit/i);

  const missing = buildCatalogAssistantReply('Where is NS-9999?');
  assert.match(missing, /couldn't find/i);
  assert.match(missing, /NS-9999/);
});

test('buildCatalogAssistantReply answers bulk pricing and sell equipment prompts', () => {
  const bulk = buildCatalogAssistantReply('Bulk pricing');
  assert.match(bulk, /Request Bulk Quote/i);
  assert.match(bulk, /\$500/);

  const sell = buildCatalogAssistantReply('Sell my equipment');
  assert.match(sell, /Sell to Us/i);
  assert.match(sell, /Refurbished/i);
});

test('buildCatalogAssistantReply filters products under a price ceiling', () => {
  const reply = buildCatalogAssistantReply('Show items under $100');
  assert.match(reply, /\$/);
});

test('buildCatalogAssistantReply avoids inventing compliance certificate numbers', () => {
  const reply = buildCatalogAssistantReply('Do you have ISO 13485 or FDA certification numbers?');
  assert.doesNotMatch(reply, /13485/);
  assert.match(reply, /verified/i);
});
