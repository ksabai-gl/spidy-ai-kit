#!/usr/bin/env node
/**
 * Thin forwarder — SoT: template-packs/shared/tools/ai-kit/ensure-integration-gitignore.mjs
 * Keeps `node context-kit/scripts/ensure-integration-gitignore.mjs` working in the ai-kit clone.
 */
import { forwardKitScript } from '../scaffold/template-packs/shared/tools/ai-kit/forward-cli.mjs';

forwardKitScript('ensure-integration-gitignore.mjs');
