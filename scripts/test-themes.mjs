import { execFileSync } from 'node:child_process';

function run(theme, ...args) {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    stdio: 'inherit',
    env: { ...process.env, PORTFOLIO_THEME: theme },
  });
}

const options = process.argv.includes('--layouts') ? ['--ignore-snapshots'] : [];

// Keep the local build and guide on the default design, even after a failed comparison.
try {
  run('architectural', 'run', 'guide');
  run('architectural', 'exec', '--', 'playwright', 'test', ...options);
} finally {
  run('default', 'run', 'guide');
}
run('default', 'exec', '--', 'playwright', 'test', ...options);
