import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import process from 'node:process';

export const APP_CONTROL_POLICY_ERROR_CODE = 4551;

export function getDefaultTauriTargetDir(cwd) {
  return path.join(cwd, 'target-local', 'tauri');
}

export function detectAppControlPolicyBlock(output) {
  return output.includes(`os error ${APP_CONTROL_POLICY_ERROR_CODE}`);
}

function getBuildCommand(argv) {
  if (process.platform === 'win32') {
    const escapedArgs = ['npx', 'tauri', 'build', ...argv].map((part) =>
      /[\s"]/u.test(part) ? `"${part.replace(/"/g, '\\"')}"` : part,
    );
    return {
      command: 'cmd.exe',
      args: ['/d', '/s', '/c', escapedArgs.join(' ')],
    };
  }

  return {
    command: 'npx',
    args: ['tauri', 'build', ...argv],
  };
}

function printPolicyGuidance(targetDir) {
  const lines = [
    '',
    '[tauri-build-guard] Tauri packaging is blocked by Windows application control policy.',
    `[tauri-build-guard] Cargo target dir: ${targetDir}`,
    '[tauri-build-guard] The build scripts compiled by Cargo cannot be executed on this machine.',
    '[tauri-build-guard] This is an environment policy issue, not an app-code issue.',
    '[tauri-build-guard] Next step: build the Tauri package on a machine or policy scope that allows Cargo build-script executables.',
  ];
  console.error(lines.join('\n'));
}

export async function runBuild(argv = process.argv.slice(2), cwd = process.cwd()) {
  const targetDir = process.env.TAURI_GUARD_TARGET_DIR || getDefaultTauriTargetDir(cwd);
  const env = {
    ...process.env,
    CARGO_TARGET_DIR: targetDir,
  };

  const buildCommand = getBuildCommand(argv);

  const child = spawn(buildCommand.command, buildCommand.args, {
    cwd,
    env,
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  let combinedOutput = '';

  child.stdout.on('data', (chunk) => {
    const text = chunk.toString();
    combinedOutput += text;
    process.stdout.write(text);
  });

  child.stderr.on('data', (chunk) => {
    const text = chunk.toString();
    combinedOutput += text;
    process.stderr.write(text);
  });

  const exitCode = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', resolve);
  });

  if (exitCode !== 0 && detectAppControlPolicyBlock(combinedOutput)) {
    printPolicyGuidance(targetDir);
  }

  process.exit(exitCode ?? 1);
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  await runBuild();
}
