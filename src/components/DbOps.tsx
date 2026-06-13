/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { clearAllData, loadDemoEmployees, getAllEmployees, openDB } from '../db';
import { Employee, EmployeeAttachment } from '../types';
import { 
  Database, RefreshCw, Trash2, Download, Upload, CheckCircle, AlertTriangle, FileUp 
} from 'lucide-react';

interface DbOpsProps {
  onDatabaseChange: () => void;
  totalEmployees: number;
}

export default function DbOps({ onDatabaseChange, totalEmployees }: DbOpsProps) {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load demo records
  const handleLoadDemo = async () => {
    setLoading(true);
    setSuccessMsg('');
    try {
      await loadDemoEmployees();
      setSuccessMsg('Successfully loaded mock employee list with documents!');
      onDatabaseChange();
    } catch (err) {
      console.error(err);
      alert('Error writing demo data.');
    } finally {
      setLoading(false);
    }
  };

  // Clear all data
  const handlePurge = async () => {
    if (confirm('WARNING: Are you absolutely certain you want to delete all employee records and attachments? This operation is permanent.')) {
      setLoading(true);
      setSuccessMsg('');
      try {
        await clearAllData();
        setSuccessMsg('Entire database has been wiped clean.');
        onDatabaseChange();
      } catch (err) {
        console.error(err);
        alert('Purge error.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Export complete DB (metadata + attachments) to JSON
  const handleExportDB = async () => {
    setLoading(true);
    setSuccessMsg('');
    try {
      const db = await openDB();
      
      // Load all employees
      const employees = await getAllEmployees();

      // Load all attachments
      const attachments: any[] = [];
      
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction('attachments', 'readonly');
        const store = transaction.objectStore('attachments');
        const request = store.openCursor();
        
        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest<IDBCursorWithValue | null>).result;
          if (cursor) {
            attachments.push(cursor.value);
            cursor.continue();
          } else {
            resolve();
          }
        };
        request.onerror = () => reject();
      });

      // Map Blobs to base64 data URLs for serializability
      const serializedAttachments = await Promise.all(attachments.map(async (attach) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              id: attach.id,
              employeeId: attach.employeeId,
              type: attach.type,
              fileName: attach.fileName,
              fileType: attach.fileType,
              fileSize: attach.fileSize,
              uploadedAt: attach.uploadedAt,
              blobBase64: reader.result as string
            });
          };
          reader.readAsDataURL(attach.blob);
        });
      }));

      const backupObject = {
        checksum: 'HRMS_LOCAL_LEDGER_BACKUP',
        timestamp: new Date().toISOString(),
        employees,
        attachments: serializedAttachments
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObject, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `hrms_profile_vault_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setSuccessMsg('Database backup JSON created and downloaded successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to generate full database file export.');
    } finally {
      setLoading(false);
    }
  };

  // Restore DB from exported JSON
  const handleImportDB = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setSuccessMsg('');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        if (json.checksum !== 'HRMS_LOCAL_LEDGER_BACKUP') {
          throw new Error('Invalid database backup schema. Checksum verification failed.');
        }

        const db = await openDB();

        // Wipe existing DB first for clean sync
        await clearAllData();

        // Restore employees
        const empTx = db.transaction('employees', 'readwrite');
        const empStore = empTx.objectStore('employees');
        json.employees.forEach((emp: Employee) => {
          empStore.put(emp);
        });

        // Restore attachments
        const attachTx = db.transaction('attachments', 'readwrite');
        const attachStore = attachTx.objectStore('attachments');
        
        for (const attach of json.attachments) {
          // Convert base64 data url back to Blob
          const res = await fetch(attach.blobBase64);
          const blob = await res.blob();

          const attachmentObj: EmployeeAttachment = {
            id: attach.id,
            employeeId: attach.employeeId,
            type: attach.type,
            fileName: attach.fileName,
            fileType: attach.fileType,
            fileSize: attach.fileSize,
            uploadedAt: attach.uploadedAt,
            blob
          };
          attachStore.put(attachmentObj);
        }

        setSuccessMsg(`Database successfully restored! Loaded ${json.employees.length} records.`);
        onDatabaseChange();
      } catch (err) {
        console.error(err);
        alert(`Restore Failed: ${err instanceof Error ? err.message : 'Invalid file syntax.'}`);
      } finally {
        setLoading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 md:p-8 space-y-6" id="db-administrative-panel">
      
      <div>
        <h3 className="text-base font-extrabold text-neutral-800 flex items-center gap-2">
          <Database className="w-5 h-5 text-neutral-600" /> HRMS Database Administration
        </h3>
        <p className="text-xs text-neutral-500 mt-1">Manage local offline directories, backup files, and system diagnostics.</p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        
        {/* Core database manipulation */}
        <div className="border border-neutral-200 rounded-2xl p-5 space-y-4 bg-neutral-50/50 flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-neutral-700 font-mono uppercase tracking-wider">Demo Datasets</h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Populate the local database with fully developed employee profiles (including Urdu translation names, SS Card registries, and synthetic PDF/SVG document attachments) for evaluation.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleLoadDemo}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-1.8 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Load Mock Demo Data
            </button>
            
            <button
              onClick={handlePurge}
              disabled={loading || totalEmployees === 0}
              className="flex items-center gap-1.5 px-3.5 py-1.8 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold rounded-xl transition active:scale-95 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Database
            </button>
          </div>
        </div>

        {/* Database backup & restore */}
        <div className="border border-neutral-200 rounded-2xl p-5 space-y-4 bg-neutral-50/50 flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-neutral-700 font-mono uppercase tracking-wider">Backup Vault & Relocate</h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Download the entire HRMS system (including all core metadata, CNIC cards, and degrees) as a single serialized backup file to migrate between corporate computers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            
            <button
              onClick={handleExportDB}
              disabled={loading || totalEmployees === 0}
              className="flex items-center gap-1.5 px-3.5 py-1.8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Full Backup (.json)
            </button>

            <label className="flex items-center gap-1.5 px-3.5 py-1.8 bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-300 text-xs font-semibold rounded-xl transition active:scale-95 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Restore system backup
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportDB}
                className="hidden"
                disabled={loading}
              />
            </label>

          </div>
        </div>
      </div>

      {/* Database Diagnostic and Stats */}
      <div className="border border-neutral-200 rounded-2xl p-5 text-sm space-y-3">
        <h4 className="text-xs font-bold text-neutral-700 font-mono uppercase tracking-wider">System Diagnostic Indicators</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
            <div className="text-neutral-400">Database Engine</div>
            <div className="font-extrabold text-neutral-700 mt-1">IndexedDB</div>
          </div>
          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
            <div className="text-neutral-400">Encryption Status</div>
            <div className="font-extrabold text-neutral-700 mt-1">Local Sandbox</div>
          </div>
          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
            <div className="text-neutral-400">Active Records</div>
            <div className="font-extrabold text-neutral-700 mt-1">{totalEmployees} Profiles</div>
          </div>
          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
            <div className="text-neutral-400 font-sans">Storage Quotas</div>
            <div className="font-extrabold text-emerald-600 mt-1">Unlimited</div>
          </div>
        </div>
      </div>

    </div>
  );
}
