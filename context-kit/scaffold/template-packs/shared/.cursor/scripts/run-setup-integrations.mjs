#!/usr/bin/env node
/**
 * /setup-integrations hook entry — runs tools/ai-kit/setup-integrations.mjs
 */
import { forwardKitScript } from '../../tools/ai-kit/forward-cli.mjs';

if (process.argv.length <= 2) {
  process.argv.push('--help');
}
forwardKitScript('setup-integrations.mjs');
