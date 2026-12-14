// This file provides a modal dialog for exporting and importing tournament JSON files.

import React, { useState, useRef } from 'react';
import { Modal } from '../common/Modal';
import { TournamentConfig } from '../../domain/models/tournament';
import { downloadTournamentFile } from '../../domain/validation/export';
import { parseAndValidateTournamentJson, MAX_IMPORT_BYTES } from '../../domain/validation/import';
import { Download, Upload, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: TournamentConfig;
  onImportSuccess: (importedConfig: TournamentConfig) => void;
}

export function ImportExportModal({
  isOpen,
  onClose,
  config,
  onImportSuccess,
}: ImportExportModalProps): React.JSX.Element {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [importedConfig, setImportedConfig] = useState<TournamentConfig | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setImportedConfig(null);
    }
  }, [isOpen]);

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setImportedConfig(null);

    if (file.size > MAX_IMPORT_BYTES) {
      setErrorMessage('File is too large. Maximum supported size is 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string') {
        setErrorMessage('Failed to read file.');
        return;
      }

      const result = parseAndValidateTournamentJson(content);
      if (result.success) {
        setImportedConfig(result.config);
      } else {
        setErrorMessage(result.error);
      }
    };
    reader.readAsText(file);
  }

  function handleApplyImport() {
    if (!importedConfig) return;
    onImportSuccess(importedConfig);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Backup & Share Tournament" maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Export Section */}
        <div className="rounded-xl bg-slate-800/60 p-4 border border-slate-700/80">
          <div className="flex items-center gap-3 mb-2">
            <Download className="h-5 w-5 text-emerald-400" />
            <h3 className="font-bold text-white text-base">Export Tournament Setup</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Download your current tournament schedule, chip colors, and blind structure to a JSON file.
            You can keep this as an offline backup or transfer it to another laptop, tablet, or phone.
          </p>
          <button
            type="button"
            onClick={() => downloadTournamentFile(config)}
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 text-sm shadow-md transition-colors w-full sm:w-auto"
          >
            <Download className="h-4 w-4" />
            <span>Download Configuration File</span>
          </button>
        </div>

        {/* Import Section */}
        <div className="rounded-xl bg-slate-800/60 p-4 border border-slate-700/80">
          <div className="flex items-center gap-3 mb-2">
            <Upload className="h-5 w-5 text-cyan-400" />
            <h3 className="font-bold text-white text-base">Import Tournament Setup</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Load an existing tournament JSON configuration file from your computer or device.
          </p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelected}
            accept=".json,application/json"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold px-4 py-2.5 text-sm transition-colors w-full sm:w-auto"
          >
            <FileText className="h-4 w-4" />
            <span>Select JSON File</span>
          </button>

          {/* Validation Error Message */}
          {errorMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-950/50 border border-rose-800 p-3 text-rose-300 text-xs font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Validated Configuration Preview */}
          {importedConfig && (
            <div className="mt-4 rounded-lg bg-emerald-950/30 border border-emerald-800/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Valid Tournament Configuration</span>
              </div>
              <div className="text-xs text-slate-300 space-y-1 pl-6">
                <div>
                  <strong>Name:</strong> {importedConfig.name}
                </div>
                <div>
                  <strong>Levels & Breaks:</strong> {importedConfig.levels.length} total
                </div>
                <div>
                  <strong>Chips:</strong> {importedConfig.chips.length} denominations
                </div>
              </div>

              <div className="pt-2 pl-6">
                <button
                  type="button"
                  onClick={handleApplyImport}
                  className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 text-xs shadow-md transition-colors"
                >
                  Load This Tournament
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Close Button */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 hover:bg-slate-700 px-5 py-2 text-sm font-semibold text-slate-300"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
