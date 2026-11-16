/**
 * Fixed fixture profiles for pack-output golden hashes.
 * Keep stable — changing these invalidates lib/pack-output-golden-hashes.json.
 */

export const BACKEND_DRY_PACKS = ['dotnet', 'go', 'php', 'python', 'node-service', 'node-library'];

export function fixtureProfile(packId) {
  const isPython = packId === 'python';
  const isNode = packId === 'node-service' || packId === 'node-library';
  const isDotnet = packId === 'dotnet';
  const isGo = packId === 'go';
  const isPhp = packId === 'php';
  return {
    repoName: 'sample-backend',
    repoType: isNode
      ? packId
      : isPython
        ? 'python-service'
        : isDotnet
          ? 'dotnet-service'
          : isGo
            ? 'go-service'
            : isPhp
              ? 'php-service'
              : 'backend',
    referenceRepo: 'reference-backend',
    prBase: 'master',
    git: {
      bitbucketHost: 'https://bitbucket.example.com',
      bitbucketProject: 'PROJ',
      bitbucketRepo: 'sample-backend',
    },
    packageManager: isNode
      ? 'npm'
      : isPhp
        ? 'composer'
        : isPython
          ? 'pip'
          : isGo
            ? 'go'
            : isDotnet
              ? 'dotnet'
              : 'none',
    buildSystem: isNode
      ? 'node'
      : isPython
        ? 'python'
        : isDotnet
          ? 'dotnet'
          : isGo
            ? 'go'
            : isPhp
              ? 'php'
              : 'node',
    manifestFile: isNode
      ? 'package.json'
      : isPython
        ? 'requirements.txt'
        : isDotnet
          ? 'App.csproj'
          : isGo
            ? 'go.mod'
            : isPhp
              ? 'composer.json'
              : 'package.json',
    language: isNode
      ? 'typescript'
      : isPython
        ? 'python'
        : isDotnet
          ? 'csharp'
          : isGo
            ? 'go'
            : isPhp
              ? 'php'
              : 'unknown',
    stack: {
      java: null,
      react: null,
      springBoot: false,
      tanstackRouter: false,
      python: isPython ? '3.11' : null,
      databricksBundle: false,
      go: isGo ? '1.22' : null,
    },
    modules: [],
    testing: {
      unit: isPython
        ? 'pytest'
        : isGo
          ? 'go-test'
          : isDotnet
            ? 'dotnet-test'
            : isPhp
              ? 'phpunit'
              : 'vitest',
      integration: 'none',
      e2e: 'none',
    },
    scripts: isNode ? ['test', 'lint', 'build'] : [],
    qualityGate: { formatScript: null, hasSonar: false, lintTool: isPython ? 'ruff' : null },
    suggestedSkills: [],
    srcTopLevel: isNode ? ['src'] : [],
    confirm: [],
    existingContext: { agentsMd: false },
    commands: {
      lint: isPython ? 'ruff check .' : undefined,
      unit: isPython
        ? 'pytest'
        : isGo
          ? 'go test ./...'
          : isDotnet
            ? 'dotnet test'
            : isPhp
              ? 'vendor/bin/phpunit'
              : undefined,
      build: isGo ? 'go build ./...' : isDotnet ? 'dotnet build' : undefined,
    },
    templatePack: packId,
  };
}

export function isGeneratedPackFile(rel) {
  return !(rel.endsWith('.pack.md') || rel === 'README.pack.md' || rel === 'pack-meta.json');
}
