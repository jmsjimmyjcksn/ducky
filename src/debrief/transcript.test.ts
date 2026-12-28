import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applyRecognitionResult, collapseRepeatedTranscript, joinSessionTranscript } from './transcript.ts';

test('an interim hypothesis replaces the previous guess', () => {
  assert.equal(applyRecognitionResult('', 'hel', false), 'hel');
  assert.equal(applyRecognitionResult('hel', 'hello Sam', false), 'hello Sam');
});

test('a final result keeps the longer phrase', () => {
  assert.equal(applyRecognitionResult('hello', 'hello Sam', true), 'hello Sam');
  assert.equal(applyRecognitionResult('hello Sam', 'hello', true), 'hello Sam');
});

test('a new final segment is appended', () => {
  assert.equal(applyRecognitionResult('Maya started karate', 'Ask how it is going', true), 'Maya started karate Ask how it is going');
});

test('blank results do not erase what was heard', () => {
  assert.equal(applyRecognitionResult('hello', '   ', true), 'hello');
});

test('a restarted iPhone session keeps the earlier words', () => {
  assert.equal(applyRecognitionResult('Maya started karate', 'Ask how', false), 'Maya started karate Ask how');
  assert.equal(joinSessionTranscript('Maya started karate', 'Ask how it is going'), 'Maya started karate Ask how it is going');
  assert.equal(joinSessionTranscript('Maya started karate', 'Maya started karate today'), 'Maya started karate today');
});

test('a repeated phrase is kept once', () => {
  assert.equal(collapseRepeatedTranscript('Sam loves oat milk Sam loves oat milk'), 'Sam loves oat milk');
  assert.equal(joinSessionTranscript('Sam loves oat milk', 'Sam loves oat milk'), 'Sam loves oat milk');
  assert.equal(applyRecognitionResult('Sam loves oat milk', 'Sam loves oat milk.', true), 'Sam loves oat milk.');
});
