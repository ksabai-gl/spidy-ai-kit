import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const TEST_RUNNERS = {
  vitest: ['vitest', '@vitest/coverage-v8'],
  jest: ['jest', '@jest/core'],
  mocha: ['mocha', '@types/mocha'],
};

const E2E_TOOLS = {
  playwright: ['@playwright/test', 'playwright'],
  cypress: ['cypress'],
  selenium: ['selenium-webdriver', 'webdriverio', '@wdio/cli'],
};

/** Backend Node frameworks — signals a service/BFF rather than a browser app. */
const SERVER_FRAMEWORKS = ['express', 'fastify', 'koa', '@nestjs/core', 'hapi', '@hapi/hapi', 'restify'];

/** Any client-side router, not just TanStack — signals a browser SPA. */
const ROUTER_DEPS = ['@tanstack/react-router', 'react-router-dom', 'react-router', 'vue-router', '@angular/router'];

/** JVM test artifacts, most specific first. */
const JVM_TEST_RUNNERS = {
  junit5: ['junit-jupiter', 'junit-jupiter-api', 'junit-jupiter-engine', 'spring-boot-starter-test'],
  junit4: ['junit', 'junit-vintage-engine'],
  testng: ['testng'],
};

const JVM_INTEGRATION_TOOLS = {
  testcontainers: ['testcontainers', 'junit-jupiter-testcontainers', 'postgresql', 'mysql', 'mssqlserver'],
  'spring-boot-test': ['spring-boot-starter-test', 'spring-boot-test'],
  dbunit: ['dbunit'],
};

const JVM_LINT_PLUGINS = {
  spotless: ['spotless-maven-plugin', 'com.diffplug.spotless'],
  checkstyle: ['maven-checkstyle-plugin', 'checkstyle'],
  pmd: ['maven-pmd-plugin', 'pmd'],
};

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function readText(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function dirExists(root, rel) {
  return fs.existsSync(path.join(root, rel)) && fs.statSync(path.join(root, rel)).isDirectory();
}

function fileExists(root, rel) {
  return fs.existsSync(path.join(root, rel)) && fs.statSync(path.join(root, rel)).isFile();
}

function detectFormatScript(scriptKeys) {
  const order = ['format:check', 'prettier:check', 'check-format', 'lint:prettier', 'format', 'prettier'];
  return order.find((k) => scriptKeys.includes(k)) || null;
}

function fileContains(root, rel, needle) {
  try {
    const full = path.join(root, rel);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return false;
    return fs.readFileSync(full, 'utf8').toLowerCase().includes(needle.toLowerCase());
  } catch {
    return false;
  }
}

function detectPackageManager(root) {
  if (fileExists(root, 'yarn.lock')) return 'yarn';
  if (fileExists(root, 'pnpm-lock.yaml')) return 'pnpm';
  if (fileExists(root, 'package-lock.json')) return 'npm';
  return '[CONFIRM]';
}

function detectFromDeps(deps, map) {
  const all = { ...deps };
  for (const [name, keys] of Object.entries(map)) {
    if (keys.some((k) => all[k])) return name;
  }
  return null;
}

function detectAllFromDeps(deps, map) {
  const all = { ...deps };
  return Object.entries(map)
    .filter(([, keys]) => keys.some((k) => all[k]))
    .map(([name]) => name);
}

/** Same shape as detectAllFromDeps but for a flat Set of artifact ids. */
function detectAllFromSet(set, map) {
  return Object.entries(map)
    .filter(([, keys]) => keys.some((k) => set.has(k)))
    .map(([name]) => name);
}

function getMajor(version) {
  if (!version || typeof version !== 'string') return null;
  const m = version.match(/(\d+)/);
  return m ? m[1] : null;
}

/** UI test runner configs at the repo root. */
const TEST_CONFIGS = {
  playwright: /^playwright\.config\.[cm]?[jt]s$/,
  cypress: /^cypress\.config\.[cm]?[jt]s$|^cypress\.json$/,
  selenium: /^wdio\.conf\.[cm]?[jt]s$/,
};

/** The runner whose config sits at the root or one folder down (e.g. `ui-tests/`), or null. */
export function rootTestConfig(root) {
  const find = (dir) => {
    let names = [];
    try { names = fs.readdirSync(dir); } catch { return null; }
    for (const [tool, re] of Object.entries(TEST_CONFIGS)) if (names.some((n) => re.test(n))) return tool;
    return null;
  };
  const here = find(root);
  if (here) return here;
  let dirs = [];
  try { dirs = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('.') && !['node_modules', 'dist', 'build', 'src'].includes(d.name)); } catch { return null; }
  for (const d of dirs) {
    const tool = find(path.join(root, d.name));
    if (tool) return tool;
  }
  return null;
}

/** JS / TS source without comments; text inside quotes (globs, URLs) is kept. */
export function stripJsComments(src) {
  const s = String(src || '');
  let out = '';
  let quote = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      out += c;
      if (c === '\\') { out += s[++i] || ''; continue; }
      if (c === quote) quote = null;
    } else if (c === "'" || c === '"' || c === '`') { quote = c; out += c; }
    else if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; if (i < s.length) out += '\n'; }
    else if (c === '/' && s[i + 1] === '*') {
      i += 2;
      while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) { if (s[i] === '\n') out += '\n'; i++; }
      i++;
    } else out += c;
  }
  return out;
}

/** `testDir` from a root playwright.config (comments ignored), e.g. `tests`. */
export function playwrightTestDir(root) {
  let names = [];
  try { names = fs.readdirSync(root); } catch { return null; }
  const cfg = names.find((n) => TEST_CONFIGS.playwright.test(n));
  if (!cfg) return null;
  const text = stripJsComments(readText(path.join(root, cfg)) || '');
  const m = text.match(/\btestDir\s*:\s*(['"`])([^'"`]+)\1/);
  return m ? m[2].replace(/^\.\//, '').replace(/\/$/, '') : null;
}

function listTopLevelDirs(root, sub = 'src') {
  const full = path.join(root, sub);
  if (!dirExists(root, sub)) return [];
  return fs.readdirSync(full, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => `${sub}/${d.name}`)
    .sort();
}

/** Immediate child directories, excluding dot/build/vendor noise. Used for JVM module maps. */
function listRepoDirs(root) {
  const skip = new Set([
    'node_modules', 'target', 'build', 'out', 'dist', 'bin', 'gradle', 'coverage',
    '.git', '.gradle', '.mvn', '.settings', '.idea', '.vscode', '.github', '.tx',
  ]);
  try {
    return fs.readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !skip.has(d.name))
      .map((d) => d.name)
      .sort();
  } catch {
    return [];
  }
}

function tryGit(root, args) {
  try {
    return execSync(`git ${args}`, { cwd: root, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch {
    return null;
  }
}

function parseBitbucketRemote(remote) {
  if (!remote) return { host: '[CONFIRM]', project: '[CONFIRM]', repo: '[CONFIRM]' };
  const ssh = remote.match(/ssh:\/\/git@([^/:]+)(?::\d+)?\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (ssh) return { host: `https://${ssh[1]}`, project: ssh[2].toUpperCase(), repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (https) return { host: `https://${https[1]}`, project: https[2].toUpperCase(), repo: https[3] };
  return { host: '[CONFIRM]', project: '[CONFIRM]', repo: '[CONFIRM]' };
}

/* ------------------------------------------------------------------ *
 * Build-system detection
 * ------------------------------------------------------------------ */

const GRADLE_ROOT_FILES = ['build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts'];

function hasGradleAtRoot(root) {
  if (GRADLE_ROOT_FILES.some((f) => fileExists(root, f))) return true;
  // Monorepo-style Gradle build with no root script (e.g. wrapper + per-module scripts).
  if (fileExists(root, 'gradlew') || fileExists(root, 'gradlew.bat')) return true;
  if (dirExists(root, 'gradle') && fileExists(root, 'gradle/wrapper/gradle-wrapper.properties')) return true;
  return false;
}

function hasMakefile(root) {
  return fileExists(root, 'Makefile') || fileExists(root, 'makefile');
}

function hasDocker(root) {
  return fileExists(root, 'Dockerfile')
    || fileExists(root, 'docker-compose.yml')
    || fileExists(root, 'docker-compose.yaml');
}

/** Python / PySpark / Databricks Asset Bundle manifests — no package.json, pom.xml, or Gradle build. */
function hasPythonAtRoot(root) {
  return fileExists(root, 'databricks.yml')
    || fileExists(root, 'databricks.yaml')
    || fileExists(root, 'requirements.txt')
    || fileExists(root, 'setup.py')
    || fileExists(root, 'pyproject.toml')
    || fileExists(root, 'manage.py');
}

/**
 * Legacy static admin / internal HTML+JS tools: Makefile bundles sources, Docker serves them.
 * Ignored when a Node, JVM, or Python manifest is present (polyglot repos keep their primary stack).
 */
function hasStaticBuildSignals(root) {
  if (fileExists(root, 'package.json') || fileExists(root, 'pom.xml') || hasGradleAtRoot(root) || hasPythonAtRoot(root)) {
    return false;
  }
  const makefile = hasMakefile(root);
  const docker = hasDocker(root);
  const staticWeb = fileExists(root, 'index.html') || dirExists(root, 'scripts');
  if (makefile && docker) return true;
  if (docker && staticWeb && (makefile || dirExists(root, 'scripts'))) return true;
  return false;
}

function parseMakefile(root) {
  const rel = fileExists(root, 'Makefile') ? 'Makefile' : fileExists(root, 'makefile') ? 'makefile' : null;
  if (!rel) return null;
  const content = readText(path.join(root, rel));
  if (!content) return null;

  const javaMatch = content.match(/^\t(java -jar[^\n]+)/m);
  const javaCmd = javaMatch ? javaMatch[1].trim() : null;

  // Prefer the target whose recipe runs java -jar (bundle/minify), not `clean`.
  const targetRe = /^([^\s#][^:\n]*):(?:[^\n]*(?:\\[\s\S]*?)?)\n((?:\t[^\n]*\n?)*)/gm;
  let bundleTarget = null;
  let m;
  while ((m = targetRe.exec(content)) !== null) {
    const name = m[1].trim();
    const recipe = m[2];
    if (/^(clean|\.PHONY|help)$/i.test(name)) continue;
    if (javaCmd && recipe.includes('java -jar')) {
      bundleTarget = name;
      break;
    }
  }

  const firstTarget = content.match(/^([^\s#][^:\n]*):/m)?.[1]?.trim();
  const defaultTarget = bundleTarget || (firstTarget && !/^(clean|\.PHONY)$/i.test(firstTarget) ? firstTarget : null);

  return {
    file: rel,
    defaultTarget,
    bundleCmd: defaultTarget ? `make ${defaultTarget}` : 'make',
    javaCmd,
  };
}

function parseDockerCompose(root) {
  for (const file of ['docker-compose.yml', 'docker-compose.yaml']) {
    if (!fileExists(root, file)) continue;
    const content = readText(path.join(root, file));
    const image = content.match(/^\s*image:\s*(\S+)/m)?.[1];
    return {
      file,
      image: image ? image.replace(/['"]/g, '') : null,
    };
  }
  return null;
}

/**
 * Which build system owns this repo, plus any secondary ones present.
 * A root `package.json` wins only when no JVM build sits alongside it,
 * so a Java repo that ships a small npm helper is still detected as JVM.
 */
export function detectBuildSystem(root) {
  const node = fileExists(root, 'package.json');
  const maven = fileExists(root, 'pom.xml');
  const gradle = hasGradleAtRoot(root);
  const python = hasPythonAtRoot(root);
  const makeDocker = hasStaticBuildSignals(root);

  const present = [];
  const dotnet = hasDotnet(root);
  const golang = fileExists(root, 'go.mod');
  const php = hasPhp(root);
  const jvm = maven || gradle;

  if (maven) present.push('maven');
  if (gradle) present.push('gradle');
  if (node) present.push('node');
  if (python) present.push('python');
  if (dotnet) present.push('dotnet');
  if (golang) present.push('go');
  if (php && !node && !jvm) present.push('php');
  if (makeDocker) present.push('make-docker');

  if (!present.length) return { primary: null, present };
  if (maven) return { primary: 'maven', present };
  if (gradle) return { primary: 'gradle', present };
  // A package.json is the Node/UI signal. Other languages win only when it is absent,
  // so a React repo that vendors a tool manifest is not treated as that backend.
  if (node) return { primary: 'node', present };
  if (golang) return { primary: 'go', present };
  if (dotnet) return { primary: 'dotnet', present };
  if (python) return { primary: 'python', present };
  if (php) return { primary: 'php', present };
  return { primary: 'make-docker', present };
}

function hasPhp(root) {
  return fileExists(root, 'composer.json');
}

function hasDotnet(root) {
  try {
    return fs.readdirSync(root).some((name) => name.endsWith('.sln') || name.endsWith('.csproj'));
  } catch {
    return false;
  }
}

function firstRootFile(root, test) {
  try {
    return fs.readdirSync(root).find(test) || null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ *
 * Maven / Gradle parsing (regex-based — no XML or Groovy dependency)
 * ------------------------------------------------------------------ */

function stripXmlComments(xml) {
  return xml.replace(/<!--[\s\S]*?-->/g, '');
}

function firstTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}>\\s*([^<]+?)\\s*</${tag}>`));
  return m ? m[1].trim() : null;
}

function allTags(xml, tag) {
  const out = [];
  const re = new RegExp(`<${tag}>\\s*([^<]+?)\\s*</${tag}>`, 'g');
  let m;
  while ((m = re.exec(xml)) !== null) out.push(m[1].trim());
  return out;
}

function blocks(xml, tag) {
  const out = [];
  const re = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g');
  let m;
  while ((m = re.exec(xml)) !== null) out.push(m[1]);
  return out;
}

export function parsePom(root, relPath = 'pom.xml') {
  const raw = stripXmlComments(readText(path.join(root, relPath)));
  if (!raw) return null;

  const parentBlock = blocks(raw, 'parent')[0] || '';
  const parentArtifact = firstTag(parentBlock, 'artifactId');

  // artifactId of the project itself: first one outside <parent>.
  const withoutParent = raw.replace(/<parent>[\s\S]*?<\/parent>/g, '');
  const artifactId = firstTag(withoutParent, 'artifactId');
  const version = firstTag(withoutParent, 'version') || firstTag(parentBlock, 'version');
  const packaging = firstTag(withoutParent, 'packaging') || 'jar';
  const name = firstTag(withoutParent, 'name');

  const modules = blocks(raw, 'modules').flatMap((b) => allTags(b, 'module'));

  const artifacts = new Set();
  for (const b of blocks(raw, 'dependencies')) {
    for (const a of allTags(b, 'artifactId')) artifacts.add(a);
  }
  const plugins = new Set();
  for (const b of blocks(raw, 'plugins')) {
    for (const a of allTags(b, 'artifactId')) plugins.add(a);
  }

  const javaVersion =
    firstTag(raw, 'java\\.version') ||
    firstTag(raw, 'maven\\.compiler\\.release') ||
    firstTag(raw, 'maven\\.compiler\\.source') ||
    firstTag(raw, 'release') ||
    null;

  const springBoot =
    (parentArtifact || '').includes('spring-boot') ||
    [...artifacts].some((a) => a.startsWith('spring-boot')) ||
    [...plugins].some((p) => p.startsWith('spring-boot'));

  return {
    artifactId, name, version, packaging, modules,
    artifacts, plugins, javaVersion, parentArtifact, springBoot,
  };
}

export function parseGradle(root) {
  const rootScripts = ['build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts']
    .filter((f) => fileExists(root, f));

  // Shared dependency scripts (dependencies.gradle, versions.gradle, gradle/*.gradle)
  const auxScripts = [];
  try {
    for (const f of fs.readdirSync(root)) {
      if (f.endsWith('.gradle') && !rootScripts.includes(f)) auxScripts.push(f);
    }
  } catch { /* unreadable root */ }
  if (dirExists(root, 'gradle')) {
    try {
      for (const f of fs.readdirSync(path.join(root, 'gradle'))) {
        if (f.endsWith('.gradle') || f.endsWith('.gradle.kts')) auxScripts.push(`gradle/${f}`);
      }
    } catch { /* ignore */ }
  }

  // Module scripts one level down. Always scanned — a monolith may declare its
  // test dependencies only in module scripts, with no root script at all.
  const moduleScripts = [];
  for (const d of listRepoDirs(root)) {
    for (const f of ['build.gradle', 'build.gradle.kts']) {
      if (fileExists(root, path.join(d, f))) moduleScripts.push(`${d}/${f}`);
    }
  }

  const scripts = [...rootScripts, ...auxScripts, ...moduleScripts];
  let raw = scripts.map((f) => readText(path.join(root, f))).join('\n');
  raw = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  const artifacts = new Set();
  // 'group:artifact:version' or "group:artifact" in any configuration
  const coordRe = /['"]([\w.\-]+):([\w.\-]+)(?::[^'"]*)?['"]/g;
  let m;
  while ((m = coordRe.exec(raw)) !== null) artifacts.add(m[2]);
  // plugin ids: id 'com.diffplug.spotless'
  const pluginRe = /id\s*[('"]+([\w.\-]+)['")]+/g;
  while ((m = pluginRe.exec(raw)) !== null) artifacts.add(m[1]);

  const includes = new Set();
  const includeRe = /include\s*[(]?\s*['"]:?([\w.\-:]+)['"]/g;
  while ((m = includeRe.exec(raw)) !== null) includes.add(m[1].replace(/^:/, ''));

  const javaVersion =
    (raw.match(/sourceCompatibility\s*=?\s*['"]?(?:JavaVersion\.VERSION_)?([\d._]+)/) || [])[1] ||
    (raw.match(/languageVersion\s*=\s*JavaLanguageVersion\.of\((\d+)\)/) || [])[1] ||
    null;

  const springBoot = [...artifacts].some((a) => a.startsWith('spring-boot') || a === 'org.springframework.boot');

  const fromScripts = moduleScripts.map((f) => path.dirname(f).replace(/\\/g, '/'));
  const modules = [...new Set([...includes, ...fromScripts])].sort();

  return {
    artifacts, plugins: artifacts, modules, javaVersion, springBoot,
    scripts, rootScripts, moduleScripts,
  };
}

/* ------------------------------------------------------------------ *
 * JVM profile
 * ------------------------------------------------------------------ */

function jvmCommands(root, buildSystem, hasLint, lintTool) {
  if (buildSystem === 'maven') {
    const mvn = fileExists(root, 'mvnw') || fileExists(root, 'mvnw.cmd') ? './mvnw' : 'mvn';
    return {
      unit: `${mvn} test`,
      integration: `${mvn} verify`,
      build: `${mvn} -DskipTests package`,
      lint: hasLint ? `${mvn} ${lintTool === 'spotless' ? 'spotless:check' : `${lintTool}:check`}` : null,
      coverage: `${mvn} verify` ,
      install: `${mvn} -DskipTests install`,
    };
  }
  const g = fileExists(root, 'gradlew') || fileExists(root, 'gradlew.bat') ? './gradlew' : 'gradle';
  return {
    unit: `${g} test`,
    integration: `${g} integrationTest [CONFIRM task name]`,
    build: `${g} build -x test`,
    lint: hasLint ? `${g} ${lintTool === 'spotless' ? 'spotlessCheck' : `${lintTool}Main`}` : null,
    coverage: `${g} jacocoTestReport`,
    install: `${g} publishToMavenLocal`,
  };
}

/**
 * Multi-module Maven keeps test dependencies in the module POMs while the root
 * only carries <dependencyManagement>. Union the whole reactor so detection does
 * not report "no test runner" for a repo that clearly has one.
 */
function parseMavenReactor(root) {
  const rootPom = parsePom(root);
  if (!rootPom) return null;

  const seen = new Set(['.']);
  const queue = rootPom.modules.map((m) => ({ dir: m, depth: 1 }));
  const allModules = [...rootPom.modules];

  while (queue.length) {
    const { dir, depth } = queue.shift();
    if (seen.has(dir) || depth > 3) continue;
    seen.add(dir);

    const rel = path.join(dir, 'pom.xml');
    if (!fileExists(root, rel)) continue;
    const child = parsePom(root, rel);
    if (!child) continue;

    for (const a of child.artifacts) rootPom.artifacts.add(a);
    for (const p of child.plugins) rootPom.plugins.add(p);
    if (child.springBoot) rootPom.springBoot = true;
    if (!rootPom.javaVersion && child.javaVersion) rootPom.javaVersion = child.javaVersion;

    for (const nested of child.modules) {
      const nestedDir = path.posix.join(dir.replace(/\\/g, '/'), nested);
      if (!seen.has(nestedDir)) {
        queue.push({ dir: nestedDir, depth: depth + 1 });
        allModules.push(nestedDir);
      }
    }
  }

  rootPom.modules = allModules;
  return rootPom;
}

function detectJvmProfile(root, buildSystem) {
  const parsed = buildSystem === 'maven' ? parseMavenReactor(root) : parseGradle(root);
  if (!parsed) throw new Error(`Could not parse the ${buildSystem} build files at ${root}`);

  const artifacts = parsed.artifacts || new Set();
  const plugins = parsed.plugins || new Set();

  const unitRunners = detectAllFromSet(artifacts, JVM_TEST_RUNNERS);
  const integrationTools = detectAllFromSet(artifacts, JVM_INTEGRATION_TOOLS);
  const lintTools = detectAllFromSet(new Set([...artifacts, ...plugins]), JVM_LINT_PLUGINS);

  const unitTest = unitRunners[0] || 'none';
  const integrationTest = integrationTools[0] || 'none';
  const lintTool = lintTools[0] || null;

  const modules = parsed.modules || [];
  const repoDirs = listRepoDirs(root);
  const hasWebModule = repoDirs.some((d) => /^(web|webapp)$/i.test(d));

  // A repo can depend on spring-boot-starter-test (or similar) purely for testing
  // without ever being a deployable service — packaging=jar with no repackage
  // plugin means "library", regardless of Spring Boot appearing in the tree.
  const hasExecutablePluginConfig = [...plugins].some((p) => p === 'spring-boot-maven-plugin' || p === 'org.springframework.boot');
  const isLibraryPackaging = buildSystem === 'maven' && parsed.packaging === 'jar' && !hasExecutablePluginConfig;

  let repoType = 'jvm-service';
  if (parsed.springBoot && !isLibraryPackaging) repoType = 'spring-service';
  if (hasWebModule && (modules.length > 3 || repoDirs.length > 5)) repoType = 'jvm-monolith';
  if ((!parsed.springBoot || isLibraryPackaging) && !modules.length && !hasWebModule) repoType = 'jvm-library';

  const commands = jvmCommands(root, buildSystem, Boolean(lintTool), lintTool);

  const hasSonar =
    fileExists(root, 'sonar-project.properties') ||
    [...plugins].some((p) => p.toLowerCase().includes('sonar')) ||
    fileContains(root, buildSystem === 'maven' ? 'pom.xml' : 'build.gradle', 'sonar') ||
    fileContains(root, 'Jenkinsfile', 'sonar') ||
    fileContains(root, 'bitbucket-pipelines.yml', 'sonar') ||
    dirExists(root, 'jenkinsfiles');

  const srcTopLevel = modules.length
    ? modules.map((m) => `${m}/`)
    : listTopLevelDirs(root, 'src');

  return {
    parsed, repoType, unitTest, unitRunners, integrationTest, integrationTools,
    lintTool, commands, hasSonar, modules, srcTopLevel,
    javaVersion: parsed.javaVersion,
    springBoot: parsed.springBoot,
  };
}

/* ------------------------------------------------------------------ *
 * Python / Databricks profile
 * ------------------------------------------------------------------ */

function parseRequirementsList(root) {
  const content = readText(path.join(root, 'requirements.txt'));
  if (!content) return [];
  return content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split(/[=<>~!\[;]/)[0].trim().toLowerCase());
}

function detectPythonTestRunner(root, reqs) {
  const hasPytestIni = fileExists(root, 'pytest.ini');
  const hasPytestCfg = fileContains(root, 'setup.cfg', '[tool:pytest]') || fileContains(root, 'pyproject.toml', '[tool.pytest');
  const hasPytestInSetup = fileContains(root, 'setup.py', 'pytest');
  if (hasPytestIni || hasPytestCfg || reqs.includes('pytest') || hasPytestInSetup) return 'pytest';
  return 'none';
}

function detectPythonLintTool(root) {
  if (fileExists(root, 'ruff.toml') || fileExists(root, '.ruff.toml') || fileContains(root, 'pyproject.toml', '[tool.ruff]')) return 'ruff';
  if (fileExists(root, '.flake8') || fileContains(root, 'tox.ini', '[flake8]') || fileContains(root, 'setup.cfg', '[flake8]')) return 'flake8';
  if (fileContains(root, 'pyproject.toml', '[tool.black]')) return 'black';
  if (fileExists(root, '.pylintrc')) return 'pylint';
  return null;
}

/** Jenkins `pythonPipeline(... pythonVersion: '3.x' ...)` block \u2014 the only reliable version signal available. */
function detectPythonVersion(root) {
  const jenkins = readText(path.join(root, 'Jenkinsfile'));
  return jenkins.match(/pythonVersion:\s*['"]([^'"]+)['"]/)?.[1] || null;
}

function detectPythonProfile(root, common) {
  const hasDatabricks = fileExists(root, 'databricks.yml') || fileExists(root, 'databricks.yaml');
  const reqs = parseRequirementsList(root);
  const hasPyspark = reqs.includes('pyspark') || fileContains(root, 'databricks.yml', 'spark_version');
  const unitTest = detectPythonTestRunner(root, reqs);
  const lintTool = detectPythonLintTool(root);
  const pythonVersion = detectPythonVersion(root);
  const hasSonar = fileExists(root, 'sonar-project.properties')
    || fileContains(root, 'Jenkinsfile', 'sonar')
    || fileContains(root, 'bitbucket-pipelines.yml', 'sonar');

  const hasSetupPy = fileExists(root, 'setup.py');
  const hasPyproject = fileExists(root, 'pyproject.toml');
  const manifestFile = hasDatabricks
    ? (fileExists(root, 'databricks.yml') ? 'databricks.yml' : 'databricks.yaml')
    : hasSetupPy ? 'setup.py' : hasPyproject ? 'pyproject.toml' : 'requirements.txt';

  const nameMatch = readText(path.join(root, 'setup.py')).match(/name\s*=\s*['"]([^'"]+)['"]/);
  const repoName = nameMatch?.[1] || path.basename(root);

  const repoType = hasDatabricks ? 'databricks-bundle' : 'python-service';
  const referenceRepo = hasDatabricks
    ? '[CONFIRM \u2014 similar Databricks Asset Bundle / PySpark ETL repo in your org]'
    : '[CONFIRM \u2014 similar Python service in your org]';

  const installCmd = fileExists(root, 'requirements.txt')
    ? 'pip install -r requirements.txt'
    : hasSetupPy ? 'pip install -e .[dev]' : '[CONFIRM install command]';
  const unitCmd = unitTest === 'pytest' ? 'pytest' : '[CONFIRM test command]';
  const lintCmd = lintTool === 'ruff' ? 'ruff check .'
    : lintTool === 'flake8' ? 'flake8 .'
      : lintTool === 'black' ? 'black --check .'
        : lintTool === 'pylint' ? 'pylint src'
          : null;
  const buildCmd = hasDatabricks ? 'databricks bundle validate' : hasSetupPy ? 'python setup.py build' : '[CONFIRM build command]';
  const deployCmd = hasDatabricks ? 'databricks bundle deploy -t <target>' : null;

  const hasIntegrationFolder = dirExists(root, 'tests/integration');

  const profile = {
    ...common,
    repoName,
    repoType,
    referenceRepo,
    language: 'python',
    manifestFile,
    packageManager: 'pip',
    stack: {
      python: pythonVersion || '[CONFIRM]',
      databricksBundle: hasDatabricks,
      pyspark: hasPyspark,
      react: null,
      mui: false,
      tanstackRouter: false,
      tanstackQuery: false,
      storybook: false,
    },
    testing: {
      unit: unitTest,
      unitRunners: unitTest === 'pytest' ? ['pytest'] : [],
      integration: hasIntegrationFolder ? 'pytest' : 'none',
      integrationTools: [],
      e2e: 'none',
      e2eTools: [],
      vitestConfig: false,
      playwrightConfig: false,
    },
    folders: {
      src: dirExists(root, 'src'),
      routes: false,
      stories: false,
      components: false,
      api: false,
      testUtils: false,
      playwrightFolder: false,
      cypressFolder: false,
    },
    srcTopLevel: listTopLevelDirs(root, 'src'),
    modules: [],
    scripts: [],
    commands: {
      install: installCmd,
      unit: unitCmd,
      build: buildCmd,
      lint: lintCmd,
      bundleDeploy: deployCmd,
    },
    qualityGate: {
      formatScript: null,
      lintTool,
      hasSonar,
    },
    suggestedSkills: [],
  };

  if (unitTest === 'none') {
    profile.confirm.push('No pytest detected \u2014 confirm the test runner / command manually');
  }
  if (!lintTool) {
    profile.confirm.push('No ruff/flake8/black/pylint config detected \u2014 confirm the lint step or mark N/A');
  }
  if (!pythonVersion) {
    profile.confirm.push('Python version not found in Jenkinsfile \u2014 confirm the runtime version manually');
  }
  if (hasDatabricks) {
    profile.confirm.push('Databricks Asset Bundle detected \u2014 confirm bundle targets/jobs in databricks.yml before deploying');
  }

  return profile;
}

/* ------------------------------------------------------------------ *
 * Public API
 * ------------------------------------------------------------------ */

/**
 * @param {string} repoPath absolute or relative path to repo root
 * @param {{ profile?: string }} [options]
 */
export function detectProfile(repoPath, options = {}) {
  const root = path.resolve(repoPath);
  const build = detectBuildSystem(root);
  const forcedStatic = options.profile === 'static-make-docker';
  // A test-automation repo with a runner config but no package.json yet: treat it as a Node test repo.
  const qaOnly = !build.primary && !forcedStatic && rootTestConfig(root);
  if (qaOnly) {
    build.primary = 'node';
    build.present = ['node'];
  }

  if (!build.primary && !forcedStatic) {
    throw new Error(
      `No supported build manifest at ${root}. Looked for package.json (Node), pom.xml (Maven), ` +
      `build.gradle / settings.gradle / gradlew (Gradle), go.mod, *.csproj/*.sln, ` +
      `databricks.yml / requirements.txt / setup.py / pyproject.toml / manage.py (Python), composer.json, ` +
      `or Makefile + Docker (static admin). Force static: --profile static-make-docker. ` +
      `A new test-automation repo: add playwright.config.ts (or cypress / wdio config), or run \`npm init playwright@latest\` first.`,
    );
  }

  const remote = tryGit(root, 'remote get-url origin');
  const bb = parseBitbucketRemote(remote);
  // origin/HEAD is the branch PRs go to; the checked-out branch is only a fallback guess.
  const originHead = tryGit(root, 'symbolic-ref refs/remotes/origin/HEAD')?.replace('refs/remotes/origin/', '') || null;
  const defaultBranch = originHead
    || tryGit(root, 'branch --show-current')
    || 'develop';

  const existingContext = {
    agentsMd: fileExists(root, 'AGENTS.md'),
    cursorCommands: dirExists(root, '.cursor/commands'),
    copilotInstructions: fileExists(root, '.github/copilot-instructions.md'),
    testingDocs: fileExists(root, 'docs/testing.md'),
  };

  const git = {
    remote,
    bitbucketHost: bb.host,
    bitbucketProject: bb.project,
    bitbucketRepo: bb.repo,
    defaultBranch,
    originHead,
    host: /github/i.test(remote || '') ? 'github' : remote ? 'bitbucket' : null,
  };

  if (options.buildSystem) {
    const wanted = options.buildSystem;
    if (!build.present.includes(wanted)) {
      throw new Error(
        `This repo has no ${wanted} manifest. Found: ${build.present.join(', ') || 'nothing'}.`,
      );
    }
    build.primary = wanted;
  }

  const primary = build.primary || (forcedStatic ? 'make-docker' : null);
  const common = {
    repoPath: root,
    buildSystem: primary,
    buildSystemsPresent: build.present.length ? build.present : (forcedStatic ? ['make-docker'] : []),
    git,
    existingContext,
    confirm: [],
  };

  if (primary === 'make-docker') {
    return detectStaticProfile(root, common, { forced: forcedStatic && !build.primary });
  }
  if (primary === 'node') return detectNodeProfile(root, common, { noManifest: Boolean(qaOnly) });
  if (primary === 'python') return detectPythonProfile(root, common);
  if (primary === 'dotnet' || primary === 'go' || primary === 'php') {
    return detectOtherBackendProfile(root, common);
  }
  return buildJvmProfileObject(root, common);
}

function detectStaticProfile(root, common, { forced = false } = {}) {
  const makefile = parseMakefile(root);
  const compose = parseDockerCompose(root);
  const hasDockerfile = fileExists(root, 'Dockerfile');
  const dockerfile = hasDockerfile ? readText(path.join(root, 'Dockerfile')) : '';
  const repoName = path.basename(root);

  const dockerImage = compose?.image || repoName;
  const dockerBuildCmd = hasDockerfile ? `docker build -t ${dockerImage} .` : '[CONFIRM docker build]';
  const dockerUpCmd = compose ? 'docker-compose up -d' : hasDockerfile ? `docker run -p 80:80 ${dockerImage}` : '[CONFIRM]';
  const dockerDownCmd = compose ? 'docker-compose down' : 'N/A';

  const profile = {
    ...common,
    repoName,
    repoType: 'static-admin',
    referenceRepo: '[CONFIRM — similar static admin or internal tool in your org]',
    language: 'javascript',
    manifestFile: makefile?.file || (hasDockerfile ? 'Dockerfile' : '[CONFIRM manifest]'),
    packageManager: 'none',
    stack: {
      bundleTool: makefile?.javaCmd?.includes('compiler.jar') ? 'closure-compiler' : makefile ? 'make' : null,
      webServer: /nginx/i.test(dockerfile) ? 'nginx' : null,
      hasDockerCompose: Boolean(compose),
      hasDockerfile,
      react: null,
      mui: false,
      tanstackRouter: false,
      tanstackQuery: false,
      storybook: false,
    },
    testing: {
      unit: 'none',
      unitRunners: [],
      integration: 'none',
      integrationTools: [],
      e2e: 'none',
      e2eTools: [],
      vitestConfig: false,
      playwrightConfig: false,
    },
    folders: {
      src: dirExists(root, 'src'),
      routes: false,
      stories: false,
      components: false,
      api: dirExists(root, 'api'),
      testUtils: false,
      playwrightFolder: false,
      cypressFolder: false,
      scripts: dirExists(root, 'scripts'),
      styles: dirExists(root, 'styles'),
      conf: dirExists(root, 'conf'),
    },
    srcTopLevel: listRepoDirs(root),
    modules: [],
    scripts: [],
    commands: {
      bundle: makefile ? makefile.bundleCmd : '[CONFIRM bundle command]',
      bundleAlt: makefile?.javaCmd || '[CONFIRM — Makefile java line when make is unavailable]',
      dockerBuild: dockerBuildCmd,
      dockerUp: dockerUpCmd,
      dockerDown: dockerDownCmd,
      build: dockerBuildCmd,
    },
    qualityGate: {
      formatScript: null,
      lintTool: null,
      hasSonar:
        fileContains(root, 'Jenkinsfile', 'sonar') ||
        fileContains(root, 'bitbucket-pipelines.yml', 'sonar'),
    },
    suggestedSkills: [],
  };

  if (forced) {
    profile.confirm.push('Forced static-make-docker profile — verify Makefile/Docker detection manually');
  }
  if (!makefile) {
    profile.confirm.push('No Makefile found — confirm the JS bundle / build command in AGENTS.md');
  }
  if (!hasDockerfile && !compose) {
    profile.confirm.push('No Dockerfile or docker-compose — confirm how this app is run locally');
  }
  if (makefile) {
    profile.confirm.push('Windows: `make` may be unavailable — use BUNDLE_CMD_ALT or install make (Git Bash / Chocolatey)');
  }
  profile.confirm.push('No automated test runner — quality gate is bundle + Docker build; browser verify is manual');

  return profile;
}

function detectNodeProfile(root, common, { noManifest = false } = {}) {
  const pkg = readJson(path.join(root, 'package.json')) || {};
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

  const unitRunners = detectAllFromDeps(deps, TEST_RUNNERS);
  const e2eTools = detectAllFromDeps(deps, E2E_TOOLS);
  const unitTest = unitRunners[0] || 'none';
  const configTool = rootTestConfig(root);
  if (configTool && !e2eTools.includes(configTool)) e2eTools.unshift(configTool);
  const e2eTest = e2eTools[0] || 'none';

  const hasTypeScript = fileExists(root, 'tsconfig.json');
  const hasStorybook = Boolean(deps['@storybook/react'] || deps['storybook'] || dirExists(root, '.storybook'));
  const hasTanstackRouter = Boolean(deps['@tanstack/react-router']);
  const hasRouter = ROUTER_DEPS.some((d) => deps[d]);
  const hasTanstackQuery = Boolean(deps['@tanstack/react-query']);
  const hasReact = Boolean(deps.react);
  const hasMui = Boolean(deps['@mui/material'] || deps['@icims-design-system/mui-core']);
  const hasI18n = Boolean(deps['react-i18next'] || deps['@icims-design-system/i18next']);
  const hasServerFramework = SERVER_FRAMEWORKS.some((d) => deps[d]);
  const hasBrowserEntry = fileExists(root, 'index.html') || dirExists(root, 'public');

  const folders = {
    src: dirExists(root, 'src'),
    routes: dirExists(root, 'src/routes'),
    stories: dirExists(root, 'src/stories'),
    components: dirExists(root, 'src/components'),
    api: dirExists(root, 'src/api'),
    testUtils: dirExists(root, 'src/test-utils'),
    playwrightFolder: dirExists(root, 'test') || dirExists(root, 'e2e'),
    cypressFolder: dirExists(root, 'cypress'),
  };

  // Order matters: each branch below only runs if every earlier one missed,
  // so a stronger/more specific signal (router, server framework, bin entry)
  // must be checked before the broad "has a src folder" fallback wins by default.
  // A test-automation repo: a UI test runner (config or dependency) and nothing that builds an app.
  const hasAppFramework = hasReact || hasRouter || hasServerFramework || hasStorybook
    || ['vue', '@angular/core', 'svelte', 'next', 'nuxt', 'vite', 'webpack'].some((d) => deps[d]);
  // A package that ships code (entry points, a build) is a product with tests, not a test-only repo:
  // it stays "unknown" so the installer asks, and QA automation is one of the choices.
  const shipsCode = Boolean(pkg.main || pkg.module || pkg.exports || pkg.types || pkg.typings || pkg.publishConfig)
    || Boolean(pkg.scripts && (pkg.scripts.build || pkg.scripts.prepublishOnly));
  const isQaAutomation = e2eTest !== 'none' && !hasAppFramework && !hasBrowserEntry && !pkg.bin && !shipsCode
    && (configTool || ['tests', 'test', 'e2e', 'specs'].some((d) => dirExists(root, d)));

  let repoType = 'unknown';
  if (isQaAutomation) repoType = 'qa-automation';
  else if (hasStorybook && !hasRouter && folders.components) repoType = 'dc-library';
  else if (hasRouter && (folders.routes || hasBrowserEntry)) repoType = 'spa';
  else if (hasServerFramework && !hasReact) repoType = 'node-service';
  else if (Boolean(pkg.bin) && !hasBrowserEntry) repoType = 'node-library';
  else if (hasReact && folders.components) repoType = 'frontend';
  else if (hasBrowserEntry) repoType = 'frontend';
  else if (folders.src && !hasServerFramework) repoType = 'frontend';

  let referenceRepo = '[CONFIRM — add similar repo to workspace]';
  if (repoType === 'dc-library') {
    referenceRepo = '[CONFIRM — similar component library in your org]';
  } else if (repoType === 'spa') {
    referenceRepo = '[CONFIRM — similar SPA in your org]';
  } else if (repoType === 'node-service') {
    referenceRepo = '[CONFIRM — similar backend/BFF service in your org]';
  } else if (repoType === 'node-library') {
    referenceRepo = '[CONFIRM — similar Node CLI/library in your org]';
  } else if (repoType === 'qa-automation') {
    referenceRepo = '[CONFIRM — the product repos this suite tests]';
  }

  const suggestedSkills = [];
  if (hasTanstackQuery) suggestedSkills.push('tanstack-query-best-practices');
  if (hasTanstackRouter) suggestedSkills.push('tanstack-router-best-practices');
  if (hasTanstackRouter && hasTanstackQuery) suggestedSkills.push('tanstack-integration-best-practices');
  if (hasI18n) suggestedSkills.push('i18n-extraction');

  const scripts = pkg.scripts || {};
  if (noManifest) common.confirm.push('No package.json — add one with the test runner so `npx playwright test` (or your runner) can run');

  return {
    ...common,
    repoName: pkg.name || path.basename(root),
    repoType,
    referenceRepo,
    language: hasTypeScript ? 'typescript' : 'javascript',
    manifestFile: noManifest ? 'none' : 'package.json',
    packageManager: detectPackageManager(root),
    stack: {
      react: getMajor(deps.react),
      vite: getMajor(deps.vite),
      mui: hasMui,
      tanstackRouter: hasTanstackRouter,
      tanstackQuery: hasTanstackQuery,
      storybook: hasStorybook,
      signals: {
        hasReact,
        hasServerFramework,
        hasRouter,
        hasStorybook,
        hasBrowserEntry,
      },
    },
    testing: {
      unit: unitTest,
      unitRunners,
      integration: 'none',
      integrationTools: [],
      e2e: e2eTest,
      e2eTools,
      vitestConfig: fileExists(root, 'vitest.config.ts') || fileExists(root, 'vite.config.ts'),
      playwrightConfig: fileExists(root, 'playwright.config.js') || fileExists(root, 'playwright.config.ts'),
      testDir: playwrightTestDir(root),
    },
    folders,
    // A test repo keeps specs, data and config at the top level as well as under src/.
    srcTopLevel: repoType === 'qa-automation'
      ? [...listRepoDirs(root).filter((d) => !['src', 'node_modules', 'playwright-report', 'test-results', 'blob-report', 'docs', 'allure-results'].includes(d)), ...listTopLevelDirs(root, 'src')]
      : listTopLevelDirs(root, 'src'),
    modules: [],
    scripts: Object.keys(scripts),
    scriptCommands: scripts,
    commands: {},
    qualityGate: {
      formatScript: detectFormatScript(Object.keys(scripts)),
      hasSonar:
        fileExists(root, 'sonar-project.properties') ||
        Object.keys(scripts).some((k) => k === 'sonar' || k.startsWith('sonar:')) ||
        fileContains(root, 'bitbucket-pipelines.yml', 'sonar') ||
        fileContains(root, 'Jenkinsfile', 'sonar'),
    },
    suggestedSkills,
  };
}

function buildJvmProfileObject(root, common) {
  const jvm = detectJvmProfile(root, common.buildSystem);
  // Be explicit when a Gradle build has no root script — otherwise AGENTS.md would
  // point agents at a build.gradle that does not exist.
  const manifestFile = common.buildSystem === 'maven'
    ? 'pom.xml'
    : jvm.parsed.rootScripts?.length
      ? jvm.parsed.rootScripts[0]
      : 'build.gradle [CONFIRM — no root build script; see module scripts]';

  const repoName = jvm.parsed.artifactId || jvm.parsed.name || path.basename(root);

  const referenceRepo = jvm.repoType === 'spring-service'
    ? '[CONFIRM — similar Spring service in your org]'
    : jvm.repoType === 'jvm-monolith'
      ? '[CONFIRM — no peer monolith; map modules by hand]'
      : '[CONFIRM — similar JVM repo in your org]';

  const profile = {
    ...common,
    repoName,
    repoType: jvm.repoType,
    referenceRepo,
    language: 'java',
    manifestFile,
    packageManager: common.buildSystem,
    stack: {
      java: jvm.javaVersion || null,
      springBoot: jvm.springBoot,
      packaging: jvm.parsed.packaging || null,
      moduleCount: jvm.modules.length,
      // frontend flags stay false so shared templates render predictably
      react: null,
      mui: false,
      tanstackRouter: false,
      tanstackQuery: false,
      storybook: false,
    },
    testing: {
      unit: jvm.unitTest,
      unitRunners: jvm.unitRunners,
      integration: jvm.integrationTest,
      integrationTools: jvm.integrationTools,
      e2e: 'none',
      e2eTools: [],
      vitestConfig: false,
      playwrightConfig: false,
    },
    folders: {
      src: dirExists(root, 'src'),
      routes: false,
      stories: false,
      components: false,
      api: dirExists(root, 'api'),
      testUtils: false,
      playwrightFolder: false,
      cypressFolder: false,
    },
    srcTopLevel: jvm.srcTopLevel,
    modules: jvm.modules,
    scripts: [],
    commands: jvm.commands,
    qualityGate: {
      formatScript: null,
      lintTool: jvm.lintTool,
      hasSonar: jvm.hasSonar,
    },
    suggestedSkills: [],
  };

  if (!jvm.lintTool) {
    profile.confirm.push('No Spotless/Checkstyle/PMD detected — confirm the static-analysis step or mark N/A');
  }
  if (jvm.integrationTest === 'none') {
    profile.confirm.push('No Testcontainers/spring-boot-test detected — confirm how integration tests run');
  }
  if (common.buildSystem === 'gradle') {
    profile.confirm.push('Gradle integration-test task name is a guess — confirm the real task');
  }
  if (jvm.repoType === 'jvm-monolith') {
    profile.confirm.push(`Monolith with ${jvm.modules.length} module(s) — map modules by hand in AGENTS.md`);
  }
  if (common.buildSystemsPresent.length > 1) {
    profile.confirm.push(`Polyglot repo (${common.buildSystemsPresent.join(' + ')}) — JVM treated as primary`);
  }

  return profile;
}

function detectOtherBackendProfile(root, common) {
  const kind = common.buildSystem;
  const repoName = path.basename(root);
  const hasSonar =
    fileExists(root, 'sonar-project.properties') ||
    fileContains(root, 'bitbucket-pipelines.yml', 'sonar') ||
    fileContains(root, 'Jenkinsfile', 'sonar');

  let manifestFile = '[CONFIRM manifest]';
  let unit = '[CONFIRM]';
  let build = '[CONFIRM]';
  let version = null;
  let where = 'the source tree';

  if (kind === 'go') {
    manifestFile = 'go.mod';
    unit = 'go test ./...';
    build = 'go build ./...';
    const mod = readText(path.join(root, 'go.mod'));
    version = (mod.match(/^go\s+(\S+)/m) || [])[1] || null;
    where = 'Go packages (`*.go`). Not a `src/components` tree.';
  } else if (kind === 'php') {
    manifestFile = 'composer.json';
    const composer = readText(path.join(root, 'composer.json'));
    unit = /phpunit/i.test(composer) ? 'vendor/bin/phpunit' : '[CONFIRM — no phpunit in composer.json]';
    build = 'composer dump-autoload';
    where = 'PHP files next to `composer.json`. Not a React tree.';
  } else if (kind === 'dotnet') {
    const sln = firstRootFile(root, (n) => n.endsWith('.sln'));
    const csproj = firstRootFile(root, (n) => n.endsWith('.csproj'));
    manifestFile = sln || csproj || '[CONFIRM .csproj]';
    unit = 'dotnet test';
    build = 'dotnet build';
    where = 'C# projects (`*.csproj`). Not a React `src/components` tree.';
  } else {
    const databricks = fileExists(root, 'databricks.yml');
    manifestFile = databricks
      ? 'databricks.yml'
      : fileExists(root, 'pyproject.toml')
        ? 'pyproject.toml'
        : fileExists(root, 'requirements.txt')
          ? 'requirements.txt'
          : fileExists(root, 'setup.py')
            ? 'setup.py'
            : 'manage.py';
    const py = fileExists(root, 'pyproject.toml') ? readText(path.join(root, 'pyproject.toml')) : '';
    const pytest = /pytest/.test(py) || dirExists(root, 'tests') || dirExists(root, 'test');
    unit = pytest ? 'pytest' : '[CONFIRM — no pytest config found]';
    build = 'python -m build';
    version = (py.match(/requires-python\s*=\s*"([^"]+)"/) || [])[1] || null;
    where = databricks
      ? 'Databricks bundle (`databricks.yml`) and the Python or notebook files it names. Not a React tree.'
      : fileExists(root, 'manage.py')
        ? 'Django project (`manage.py` and apps). Not React templates unless the plan named them.'
        : 'Python modules (`src/` or the package next to the manifest).';
  }

  return {
    ...common,
    repoName,
    repoType: `${kind}-service`,
    referenceRepo: `[CONFIRM — similar ${kind} service in your org]`,
    language: kind === 'dotnet' ? 'csharp' : kind,
    manifestFile,
    packageManager: kind === 'php' ? 'composer' : kind === 'python' ? 'pip' : kind,
    stack: {
      python: kind === 'python' ? version : null,
      databricks: kind === 'python' && fileExists(root, 'databricks.yml'),
      dotnet: kind === 'dotnet' ? version : null,
      go: kind === 'go' ? version : null,
      sourceHint: where,
      react: null,
      mui: false,
      tanstackRouter: false,
      tanstackQuery: false,
      storybook: false,
      springBoot: false,
    },
    testing: {
      unit: kind === 'python' ? 'pytest' : kind === 'php' ? 'phpunit' : kind === 'go' ? 'go-test' : 'dotnet-test',
      unitRunners: [],
      integration: 'none',
      integrationTools: [],
      e2e: 'none',
      e2eTools: [],
      vitestConfig: false,
      playwrightConfig: false,
    },
    folders: {
      src: dirExists(root, 'src'),
      routes: false,
      stories: false,
      components: false,
      api: false,
      testUtils: false,
      playwrightFolder: false,
      cypressFolder: false,
    },
    srcTopLevel: dirExists(root, 'src') ? listTopLevelDirs(root, 'src') : ['.'],
    modules: [],
    scripts: [],
    commands: {
      unit,
      integration: 'N/A',
      build,
      testImport: 'the test style already in this repo — do not add a frontend test helper',
    },
    qualityGate: { formatScript: null, hasSonar },
    suggestedSkills: [],
    confirm: [`Backend stack: ${kind}. Source: ${where}`],
  };
}

export function resolveTemplatePack(profile) {
  const { repoType, testing, buildSystem } = profile;

  if (buildSystem === 'make-docker') return 'static-make-docker';

  // One JVM pack for both build tools: every Maven/Gradle difference is
  // carried by template vars (MANIFEST_FILE, UNIT_TEST_CMD, BUILD_CMD, ...).
  if (buildSystem === 'maven' || buildSystem === 'gradle') return 'java-junit';
  if (buildSystem === 'python') return 'python-pytest';
  if (buildSystem === 'php') return 'php';
  if (buildSystem === 'dotnet') return 'dotnet';
  if (buildSystem === 'go') return 'go';

  if (repoType === 'dc-library') {
    return testing.unit === 'vitest' ? 'dc-vitest' : 'generic-frontend';
  }
  if (repoType === 'spa') {
    if (testing.e2e === 'playwright') return 'spa-vitest-playwright';
    if (testing.e2e === 'cypress') return 'spa-vitest-cypress';
    if (testing.e2e === 'selenium') return 'spa-vitest-selenium';
    return 'spa-vitest-only';
  }
  if (repoType === 'node-service') return 'node-service';
  if (repoType === 'node-library') return 'node-library';
  if (repoType === 'qa-automation') return 'qa-automation';
  if (testing.e2e === 'playwright') return 'spa-vitest-playwright';
  return 'generic-frontend';
}

function readConfiguredBase(root) {
  if (!root) return null;
  try {
    const file = path.join(root, '.ai-kit.json');
    if (!fs.existsSync(file)) return null;
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    const value = String(json.prBase || json.baseBranch || '').trim();
    return value || null;
  } catch {
    return null;
  }
}

export function enrichProfileWithPack(profile) {
  const templatePack = resolveTemplatePack(profile);
  const isJvm = profile.buildSystem === 'maven' || profile.buildSystem === 'gradle';
  const isOtherBackend = profile.buildSystem === 'python' || profile.buildSystem === 'dotnet' || profile.buildSystem === 'go' || profile.buildSystem === 'php';
  const isNodeBackend = profile.repoType === 'node-service' || profile.repoType === 'node-library';

  const isStatic = profile.buildSystem === 'make-docker';
  const configuredBase = readConfiguredBase(profile.repoPath);
  const isPython = profile.buildSystem === 'python';
  const prBase = configuredBase || (isJvm || isStatic || isOtherBackend || isNodeBackend || isPython
    ? profile.git.defaultBranch || 'master'
    : profile.repoType === 'spa'
      ? (profile.git.defaultBranch === 'master' ? 'develop' : profile.git.defaultBranch) || 'develop'
      : profile.git.originHead || 'master');

  if (profile.testing.unit === 'none' && profile.testing.e2e === 'none' && profile.testing.integration === 'none') {
    profile.confirm.push('No test runner detected — add testing section manually');
  }
  if (profile.repoType === 'unknown') {
    profile.confirm.push('Repo type unclear — confirm dc-library vs spa vs node-service vs node-library vs frontend');
  }
  if (profile.git.host !== 'github' && (profile.git.bitbucketHost === '[CONFIRM]' || profile.git.bitbucketProject === '[CONFIRM]')) {
    profile.confirm.push('Bitbucket host/project/repo — fill in /commit pr or set BITBUCKET_HOST');
  }

  return {
    ...profile,
    templatePack,
    prBase,
    generatedAt: new Date().toISOString(),
  };
}

const BUILD_CHOICE = {
  maven: { side: 'backend', label: 'Backend — Java (Maven)', pack: 'java-junit' },
  gradle: { side: 'backend', label: 'Backend — Java (Gradle)', pack: 'java-junit' },
  python: { side: 'backend', label: 'Backend — Python / Databricks', pack: 'python-pytest' },
  php: { side: 'backend', label: 'Backend — PHP', pack: 'php' },
  dotnet: { side: 'backend', label: 'Backend — .NET', pack: 'dotnet' },
  go: { side: 'backend', label: 'Backend — Go', pack: 'go' },
  node: { side: 'node', label: 'Node — frontend or API, confirmed from package.json', pack: null },
};

/**
 * Whether the script must ask before writing files.
 * A single clear manifest does not ask. Mixed manifests, React+API in one
 * package.json, or a Node repo that is not clearly a UI do ask.
 * @param {{ ignoreOtherManifests?: boolean }} [options]
 */
export function stackDecision(profile, options = {}) {
  const reasons = [];
  const present = (profile.buildSystemsPresent || []).filter((id) => id !== 'make-docker');
  if (present.length > 1 && !options.ignoreOtherManifests) {
    reasons.push(`Found more than one stack: ${present.join(', ')}.`);
  }
  const isQa = profile.repoType === 'qa-automation';

  const signals = profile.stack?.signals || {};
  const nodeUnclear = profile.buildSystem === 'node' && !isQa && (
    (signals.hasReact && signals.hasServerFramework)
    || profile.repoType === 'unknown'
    || (profile.repoType === 'frontend' && !profile.stack?.react)
  );
  if (nodeUnclear && (present.length < 2 || options.ignoreOtherManifests)) {
    if (signals.hasReact && signals.hasServerFramework) {
      reasons.push('package.json has React and a server framework.');
    } else if (profile.repoType === 'unknown') {
      reasons.push('package.json does not show a UI or an API.');
    } else {
      reasons.push('No React dependency. This is not clearly a UI.');
    }
  }

  const choices = [];
  if (present.length > 1 && !options.ignoreOtherManifests) {
    for (const id of present) {
      const row = BUILD_CHOICE[id];
      if (!row) continue;
      choices.push({ buildSystem: id, side: row.side, label: row.label, pack: row.pack, repoType: null });
    }
  } else if (nodeUnclear) {
    const frontendPack = ['dc-vitest', 'spa-vitest-playwright', 'spa-vitest-cypress', 'spa-vitest-selenium'].includes(profile.templatePack)
      ? profile.templatePack
      : 'generic-frontend';
    const frontendType = profile.repoType === 'spa' || profile.repoType === 'dc-library' ? profile.repoType : 'frontend';
    if (signals.hasReact) {
      choices.push({
        buildSystem: 'node', side: 'frontend', label: 'Frontend — React', pack: frontendPack, repoType: frontendType,
      });
    } else {
      choices.push({
        buildSystem: 'node', side: 'frontend', label: 'Frontend', pack: 'generic-frontend', repoType: 'frontend',
      });
    }
    choices.push({
      buildSystem: 'node', side: 'backend', label: 'Backend — Node API', pack: 'node-service', repoType: 'node-service',
    });
    if (!signals.hasReact) {
      choices.push({
        buildSystem: 'node', side: 'backend', label: 'Backend — Node library or CLI', pack: 'node-library', repoType: 'node-library',
      });
    }
    if (profile.testing?.e2e && profile.testing.e2e !== 'none') {
      choices.push({
        buildSystem: 'node', side: 'qa', label: 'QA automation — test repo only', pack: 'qa-automation', repoType: 'qa-automation',
      });
    }
  }

  return { confident: reasons.length === 0, reasons, choices };
}
