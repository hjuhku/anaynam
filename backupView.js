/**
 * Backup & Export View (BackupExportActivity.java conversion)
 * Downloads real JSON backup (anaynam_backup.json) and imports/validates JSON files.
 */

import { buildBackupPayload, getPrefs, importBackupPayload, updatePrefs } from '../storage.js';
import { escapeHtml, formatTimestamp } from '../dateUtil.js';
import { showToast } from '../components/toast.js';

export function renderBackupView(container, ctx) {
  const prefs = getPrefs();

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">Backup &amp; Export</h1>
          <p class="page-subtitle">Save or restore your tasks locally as a JSON file.</p>
        </div>
      </div>
    </div>

    <div class="excuse-layout">
      <div class="card">
        <h2 style="margin:0 0 6px; font-size:1.15rem; font-weight:800;">Export Data</h2>
        <p style="margin:0 0 16px; color:var(--text-gray); font-size:0.92rem;">
          Save all tasks, excuse logs, and settings as <code>anaynam_backup.json</code> on your device.
        </p>
        <button id="btn-export-now" type="button" class="btn btn-primary btn-block">Export Now</button>
      </div>

      <div class="card">
        <h2 style="margin:0 0 6px; font-size:1.15rem; font-weight:800;">Import Data</h2>
        <p style="margin:0 0 16px; color:var(--text-gray); font-size:0.92rem;">
          Restore tasks from a previously exported ANAYNAM JSON backup file.
        </p>
        <input id="backup-file-input" type="file" accept=".json,application/json" class="sr-only" />
        <button id="btn-import-file" type="button" class="btn btn-outline-maroon btn-block">Import File</button>
      </div>
    </div>

    <p style="margin:16px 4px 0; color:var(--text-gray); font-size:0.9rem;">
      <strong>Last Backup:</strong> <span id="last-backup-label">${escapeHtml(prefs.lastBackup)}</span>
    </p>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));

  container.querySelector('#btn-export-now').addEventListener('click', () => {
    try {
      const payload = buildBackupPayload();
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'anaynam_backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      const timestamp = formatTimestamp(Date.now());
      updatePrefs({ lastBackup: timestamp });
      container.querySelector('#last-backup-label').textContent = timestamp;
      showToast(`Exported ${payload.tasks.length} tasks to anaynam_backup.json`, 'success');
    } catch (err) {
      showToast(`Export failed: ${err.message}`, 'error');
    }
  });

  const fileInput = container.querySelector('#backup-file-input');
  container.querySelector('#btn-import-file').addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = importBackupPayload(text);
      showToast(`Imported ${count} task${count === 1 ? '' : 's'} successfully`, 'success');
      ctx.refreshCurrent();
    } catch (err) {
      showToast(`Import failed: ${err.message}`, 'error');
    } finally {
      fileInput.value = '';
    }
  });
}
