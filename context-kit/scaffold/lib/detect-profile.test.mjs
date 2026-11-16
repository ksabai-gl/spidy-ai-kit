import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { detectBuildSystem, detectProfile, resolveTemplatePack, stackDecision } from './detect-profile.mjs';

const packsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'template-packs');

function tempRepo(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-kit-detect-'));
  for (const [rel, body] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
  }
  return root;
}

function remove(root) {
  fs.rmSync(root, { recursive: true, force: true });
}

test('a React repo stays Node when composer.json is also present', () => {
  const root = tempRepo({
    'package.json': JSON.stringify({ dependencies: { react: '18.2.0' } }),
    'composer.json': '{}\n',
  });
  try {
    const build = detectBuildSystem(root);
    assert.equal(build.primary, 'node');
    assert.equal(build.present.includes('php'), false);
    const profile = detectProfile(root);
    assert.equal(resolveTemplatePack(profile), 'generic-frontend');
  } finally {
    remove(root);
  }
});

test('a Java repo stays Java when composer.json is also present', () => {
  const root = tempRepo({
    'pom.xml': '<project><artifactId>demo</artifactId></project>\n',
    'composer.json': '{}\n',
    'package.json': '{}\n',
  });
  try {
    const build = detectBuildSystem(root);
    assert.equal(build.primary, 'maven');
    assert.equal(build.present.includes('php'), false);
    assert.equal(resolveTemplatePack(detectProfile(root)), 'java-junit');
  } finally {
    remove(root);
  }
});

test('PHP is selected only when composer.json is the stack', () => {
  const root = tempRepo({ 'composer.json': '{ "require-dev": { "phpunit/phpunit": "^10" } }\n' });
  try {
    const build = detectBuildSystem(root);
    assert.deepEqual(build, { primary: 'php', present: ['php'] });
    const profile = detectProfile(root);
    assert.equal(profile.buildSystem, 'php');
    assert.equal(profile.commands.unit, 'vendor/bin/phpunit');
    assert.equal(resolveTemplatePack(profile), 'php');
    assert.equal(stackDecision(profile).confident, true);
  } finally {
    remove(root);
  }
});

test('Python or Databricks uses python-pytest and asks when Node is also present', () => {
  const only = tempRepo({ 'databricks.yml': 'bundle:\n  name: demo\n' });
  const mixed = tempRepo({
    'package.json': JSON.stringify({ dependencies: { react: '18.2.0' } }),
    'databricks.yml': 'bundle:\n  name: demo\n',
  });
  try {
    const python = detectProfile(only);
    assert.equal(python.buildSystem, 'python');
    assert.equal(resolveTemplatePack(python), 'python-pytest');
    assert.equal(stackDecision(python).confident, true);

    const node = detectBuildSystem(mixed);
    assert.equal(node.primary, 'node');
    assert.equal(node.present.includes('python'), true);
    const decision = stackDecision(detectProfile(mixed));
    assert.equal(decision.confident, false);
    assert.equal(decision.choices.some((choice) => choice.pack === 'python-pytest'), true);
  } finally {
    remove(only);
    remove(mixed);
  }
});

test('Claude commands are the procedure, not a pointer at Cursor files', () => {
  const files = [];
  function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (full.includes(`${path.sep}.claude${path.sep}commands${path.sep}`) && name.endsWith('.md')) files.push(full);
    }
  }
  walk(packsRoot);
  assert.ok(files.length > 0);
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    assert.equal(text.includes('.cursor/commands/'), false, file);
    assert.match(text, /^---\r?\ndescription: .+\r?\n---/, `${file} needs a description`);
  }
});
