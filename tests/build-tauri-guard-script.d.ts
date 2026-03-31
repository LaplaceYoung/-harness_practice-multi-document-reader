declare module '../scripts/build-tauri-guard.mjs' {
  export const APP_CONTROL_POLICY_ERROR_CODE: number;
  export function detectAppControlPolicyBlock(output: string): boolean;
  export function getDefaultTauriTargetDir(cwd: string): string;
}
