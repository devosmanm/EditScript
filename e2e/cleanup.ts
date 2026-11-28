import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Runs once after all tests. Deletes the accounts this run created (and their data), found by the
 * run id in their email, using a script that refuses to touch anything else.
 */
export default function cleanup(): void {
  const runId = process.env['E2E_RUN_ID'] ?? '';
  if (!/^[a-f0-9]{8}$/.test(runId)) {
    process.stderr.write('Browser-test cleanup skipped: no valid run id.\n');
    return;
  }
  try {
    // Node itself runs the script through tsx: no shell, so nothing is interpreted from the id.
    execFileSync(
      process.execPath,
      ['--import', 'tsx', '--env-file-if-exists=.env', 'scripts/cleanup-e2e-data.ts', runId],
      { cwd: fileURLToPath(new URL('../server/', import.meta.url)), stdio: 'inherit' },
    );
  } catch (error) {
    // Say so loudly: leftovers are tagged with the run id and can be removed with the same script.
    const reason = error instanceof Error ? error.message : String(error);
    process.stderr.write(
      `Browser-test cleanup FAILED for run ${runId}. Run in server/: node --import tsx scripts/cleanup-e2e-data.ts ${runId} (${reason})\n`,
    );
  }
}
