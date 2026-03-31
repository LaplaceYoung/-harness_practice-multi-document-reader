import { describe, expect, it } from 'vitest';

const guardModule = (await import('../scripts/build-tauri-guard.mjs')) as {
  APP_CONTROL_POLICY_ERROR_CODE: number;
  detectAppControlPolicyBlock: (output: string) => boolean;
  getDefaultTauriTargetDir: (cwd: string) => string;
};

const {
  APP_CONTROL_POLICY_ERROR_CODE,
  detectAppControlPolicyBlock,
  getDefaultTauriTargetDir,
} = guardModule;

describe('build-tauri-guard', () => {
  it('detects Windows application control policy blocks from tauri/cargo output', () => {
    const output = [
      'error: failed to run custom build command for `schemars v0.8.22`',
      'Caused by:',
      '  could not execute process `F:\\repo\\.cargo-target\\release\\build\\schemars\\build-script-build` (never executed)',
      'Caused by:',
      `  应用程序控制策略已阻止此文件。 (os error ${APP_CONTROL_POLICY_ERROR_CODE})`,
    ].join('\n');

    expect(detectAppControlPolicyBlock(output)).toBe(true);
  });

  it('ignores unrelated tauri build failures', () => {
    const output = [
      'error[E0463]: can\'t find crate for `tauri`',
      'failed to build app: failed to build app',
    ].join('\n');

    expect(detectAppControlPolicyBlock(output)).toBe(false);
  });

  it('uses a repo-local tauri target directory by default', () => {
    expect(getDefaultTauriTargetDir('F:\\harness_test')).toBe('F:\\harness_test\\target-local\\tauri');
  });
});
