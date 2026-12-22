import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  chooseRecognitionMode,
  nextAfterVoiceStop,
  shouldRetryWithoutOnDevice,
  speechFailureFromError,
  speechFailureMessage,
} from './speech-plan.ts';

test('on-device recognition is preferred when the iPhone supports it', () => {
  assert.equal(chooseRecognitionMode({ recognitionAvailable: true, onDeviceSupported: true }), 'on-device');
});

test('Apple speech is used when on-device recognition is missing', () => {
  assert.equal(chooseRecognitionMode({ recognitionAvailable: true, onDeviceSupported: false }), 'apple');
});

test('speech stays unavailable when recognition itself is missing', () => {
  assert.equal(chooseRecognitionMode({ recognitionAvailable: false, onDeviceSupported: true }), 'unavailable');
});

test('an on-device not-allowed error retries with Apple speech once', () => {
  assert.equal(shouldRetryWithoutOnDevice({ mode: 'on-device', error: 'not-allowed', alreadyRetried: false }), true);
  assert.equal(shouldRetryWithoutOnDevice({ mode: 'on-device', error: 'not-allowed', alreadyRetried: true }), false);
  assert.equal(shouldRetryWithoutOnDevice({ mode: 'apple', error: 'not-allowed', alreadyRetried: false }), false);
});

test('permission errors stay visible instead of looking like silence', () => {
  assert.equal(speechFailureFromError('not-allowed'), 'permission-denied');
  assert.match(speechFailureMessage('permission-denied'), /microphone and speech recognition/i);
  assert.match(speechFailureMessage('permission-denied'), /separate choice/i);
});

test('an empty voice transcript stays on the listening screen', () => {
  assert.equal(nextAfterVoiceStop(''), 'stay');
  assert.equal(nextAfterVoiceStop('   '), 'stay');
  assert.equal(nextAfterVoiceStop('Maya loves oat milk lattes'), 'review');
});
