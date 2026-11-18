#!/usr/bin/env node
/**
 * Thin forwarder — SoT: template-packs/shared/tools/ai-kit/setup-integrations.mjs
 * Keeps `node context-kit/scripts/setup-integrations.mjs` working in the ai-kit clone.
 */
import { forwardKitScript } from '../scaffold/template-packs/shared/tools/ai-kit/forward-cli.mjs';

forwardKitScript('setup-integrations.mjs');
