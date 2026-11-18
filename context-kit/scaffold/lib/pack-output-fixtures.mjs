/**
 * Fixed fixture profiles for pack-output golden hashes and validate-kit.
 * Keep stable — changing these invalidates lib/pack-output-golden-hashes.json.
 */

export const BACKEND_DRY_PACKS = ['dotnet', 'go', 'php', 'python', 'node-service', 'node-library'];

const BACKEND_FIXTURES = {
  dotnet: {
    repoType: 'dotnet-service',
    packageManager: 'dotnet',
    buildSystem: 'dotnet',
    manifestFile: 'App.csproj',
    language: 'csharp',
    stackExtras: {},
    testing: { unit: 'dotnet-test', integration: 'none', e2e: 'none' },
    scripts: [],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: null },
    srcTopLevel: [],
    commands: { unit: 'dotnet test', build: 'dotnet build' },
  },
  go: {
    repoType: 'go-service',
    packageManager: 'go',
    buildSystem: 'go',
    manifestFile: 'go.mod',
    language: 'go',
    stackExtras: { go: '1.22' },
    testing: { unit: 'go-test', integration: 'none', e2e: 'none' },
    scripts: [],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: null },
    srcTopLevel: [],
    commands: { unit: 'go test ./...', build: 'go build ./...' },
  },
  php: {
    repoType: 'php-service',
    packageManager: 'composer',
    buildSystem: 'php',
    manifestFile: 'composer.json',
    language: 'php',
    stackExtras: {},
    testing: { unit: 'phpunit', integration: 'none', e2e: 'none' },
    scripts: [],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: null },
    srcTopLevel: [],
    commands: { unit: 'vendor/bin/phpunit' },
  },
  python: {
    repoType: 'python-service',
    packageManager: 'pip',
    buildSystem: 'python',
    manifestFile: 'requirements.txt',
    language: 'python',
    stackExtras: { python: '3.11' },
    testing: { unit: 'pytest', integration: 'none', e2e: 'none' },
    scripts: [],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: 'ruff' },
    srcTopLevel: [],
    commands: { lint: 'ruff check .', unit: 'pytest' },
  },
  'node-service': {
    repoType: 'node-service',
    packageManager: 'npm',
    buildSystem: 'node',
    manifestFile: 'package.json',
    language: 'typescript',
    stackExtras: {},
    testing: { unit: 'vitest', integration: 'none', e2e: 'none' },
    scripts: ['test', 'lint', 'build'],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: null },
    srcTopLevel: ['src'],
    commands: {},
  },
  'node-library': {
    repoType: 'node-library',
    packageManager: 'npm',
    buildSystem: 'node',
    manifestFile: 'package.json',
    language: 'typescript',
    stackExtras: {},
    testing: { unit: 'vitest', integration: 'none', e2e: 'none' },
    scripts: ['test', 'lint', 'build'],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: null },
    srcTopLevel: ['src'],
    commands: {},
  },
};

export function fixtureProfile(packId) {
  const cfg = BACKEND_FIXTURES[packId];
  if (!cfg) throw new Error(`fixtureProfile: unknown backend pack ${packId}`);
  return {
    repoName: 'sample-backend',
    repoType: cfg.repoType,
    referenceRepo: 'reference-backend',
    prBase: 'master',
    git: {
      bitbucketHost: 'https://bitbucket.example.com',
      bitbucketProject: 'PROJ',
      bitbucketRepo: 'sample-backend',
    },
    packageManager: cfg.packageManager,
    buildSystem: cfg.buildSystem,
    manifestFile: cfg.manifestFile,
    language: cfg.language,
    stack: {
      java: null,
      react: null,
      springBoot: false,
      tanstackRouter: false,
      python: null,
      databricksBundle: false,
      go: null,
      ...cfg.stackExtras,
    },
    modules: [],
    testing: cfg.testing,
    scripts: cfg.scripts,
    qualityGate: cfg.qualityGate,
    suggestedSkills: [],
    srcTopLevel: cfg.srcTopLevel,
    confirm: [],
    existingContext: { agentsMd: false },
    commands: cfg.commands,
    templatePack: packId,
  };
}

/** Pack-merge paths that are authoring docs, not emitted into product repos. */
export function isGeneratedPackFile(rel) {
  return !rel.endsWith('.pack.md');
}
