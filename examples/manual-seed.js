'use strict';

const { compile, SCHEMA_VERSION } = require('../src/compile');

const records = [{
  version: SCHEMA_VERSION,
  id: 'turn-12-reassurance',
  status: 'observed',
  actor: 'Anna',
  action: 'reassuring the officer',
  outcome: 'no visible improvement in the officer’s response',
  conditions: 'the ambulance had not arrived and Anna lacked new evidence',
  knownBy: ['Anna', 'officer'],
  source: 'turn 12'
}];

process.stdout.write(compile(records, { maxChars: 500, focus: ['Anna'] }) + '\n');
