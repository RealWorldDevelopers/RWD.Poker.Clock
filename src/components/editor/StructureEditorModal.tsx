// This file provides a modal dialog for editing the tournament blind ladder and breaks.

import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { TournamentConfig } from '../../domain/models/tournament';
import { TournamentLevel } from '../../domain/models/level';
import { ALL_DEFAULT_PRESETS, cloneTournamentConfig } from '../../domain/presets/default-presets';
import { Plus, Trash2, ArrowUp, ArrowDown, Coffee, Copy } from 'lucide-react';

interface StructureEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: TournamentConfig;
  onSaveConfig: (newConfig: TournamentConfig) => void;
}

export function StructureEditorModal({
  isOpen,
  onClose,
  config,
  onSaveConfig,
}: StructureEditorModalProps): React.JSX.Element {
  const [name, setName] = useState<string>(config.name);
  const [levels, setLevels] = useState<TournamentLevel[]>(config.levels);
  const [defaultDuration, setDefaultDuration] = useState<number>(config.defaultDurationMinutes);

  React.useEffect(() => {
    if (isOpen) {
      setName(config.name);
      setLevels(config.levels);
      setDefaultDuration(config.defaultDurationMinutes);
    }
  }, [isOpen, config]);

  // Renumber round numbers whenever levels order changes.
  function renumberRounds(list: TournamentLevel[]): TournamentLevel[] {
    let roundNum = 1;
    return list.map((item) => {
      if (item.isBreak) {
        return { ...item, roundNumber: undefined };
      }
      return { ...item, roundNumber: roundNum++ };
    });
  }

  function handleAddLevel() {
    const lastLevel = [...levels].reverse().find((l) => !l.isBreak);
    const newSmallBlind = lastLevel ? lastLevel.bigBlind : 25;
    const newBigBlind = newSmallBlind * 2;
    const newAnte = lastLevel && lastLevel.ante > 0 ? newBigBlind : 0;

    const newLevel: TournamentLevel = {
      id: `lvl-${Date.now()}`,
      isBreak: false,
      durationMinutes: defaultDuration,
      smallBlind: newSmallBlind,
      bigBlind: newBigBlind,
      ante: newAnte,
    };

    setLevels(renumberRounds([...levels, newLevel]));
  }

  function handleInsertBreak() {
    const breakLevel: TournamentLevel = {
      id: `brk-${Date.now()}`,
      isBreak: true,
      durationMinutes: 10,
      smallBlind: 0,
      bigBlind: 0,
      ante: 0,
      title: 'Break (10 min)',
    };
    setLevels(renumberRounds([...levels, breakLevel]));
  }

  function handleDuplicateLevel(index: number) {
    const target = levels[index];
    if (!target) return;
    const duplicated: TournamentLevel = {
      ...target,
      id: `lvl-${Date.now()}`,
    };
    const updated = [...levels];
    updated.splice(index + 1, 0, duplicated);
    setLevels(renumberRounds(updated));
  }

  function handleDeleteLevel(index: number) {
    if (levels.length <= 1) {
      alert('A tournament must have at least one level.');
      return;
    }
    const updated = levels.filter((_, i) => i !== index);
    setLevels(renumberRounds(updated));
  }

  function handleMoveLevel(index: number, direction: 'up' | 'down') {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= levels.length) return;

    const updated = [...levels];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setLevels(renumberRounds(updated));
  }

  function handleUpdateLevelField<K extends keyof TournamentLevel>(
    index: number,
    field: K,
    value: TournamentLevel[K]
  ) {
    setLevels((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  }

  function handleLoadPreset(presetId: string) {
    const found = ALL_DEFAULT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;

    if (window.confirm(`Load preset "${found.name}"? This will overwrite current levels.`)) {
      const cloned = cloneTournamentConfig(found);
      setName(cloned.name);
      setDefaultDuration(cloned.defaultDurationMinutes);
      setLevels(cloned.levels);
    }
  }

  function handleSaveAndClose() {
    if (levels.length === 0) {
      alert('Tournament must have at least one level.');
      return;
    }

    onSaveConfig({
      ...config,
      name: name.trim() || 'My Tournament',
      defaultDurationMinutes: defaultDuration,
      levels,
    });
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Tournament Structure & Blinds" maxWidth="max-w-4xl">
      <div className="space-y-6">
        {/* Preset selectors and tournament metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Tournament Name
            </label>
            <input
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-white font-medium text-sm focus:outline-hidden focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Load Preset:</span>
            {ALL_DEFAULT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className="text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 font-medium transition-colors border border-slate-700"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Levels table */}
        <div className="overflow-x-auto max-h-[50vh] pr-1">
          <table className="w-full text-left text-sm text-slate-200">
            <thead className="sticky top-0 bg-slate-900 border-b border-slate-700 text-xs uppercase tracking-wider text-slate-400 z-10">
              <tr>
                <th className="py-2 px-3">Round</th>
                <th className="py-2 px-3">Small Blind</th>
                <th className="py-2 px-3">Big Blind</th>
                <th className="py-2 px-3">Ante</th>
                <th className="py-2 px-3">Duration (min)</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono">
              {levels.map((lvl, index) => (
                <tr
                  key={lvl.id}
                  className={`hover:bg-slate-800/40 transition-colors ${
                    lvl.isBreak ? 'bg-cyan-950/20 text-cyan-200' : ''
                  }`}
                >
                  {/* Round number or Break label */}
                  <td className="py-2 px-3 whitespace-nowrap">
                    {lvl.isBreak ? (
                      <span className="inline-flex items-center gap-1 font-sans text-xs font-bold text-cyan-400 uppercase bg-cyan-950 px-2 py-0.5 rounded-sm border border-cyan-800">
                        <Coffee className="h-3 w-3" /> Break
                      </span>
                    ) : (
                      <span className="font-bold text-white">Lvl {lvl.roundNumber}</span>
                    )}
                  </td>

                  {/* Small Blind */}
                  <td className="py-2 px-3">
                    {lvl.isBreak ? (
                      <span className="text-slate-600 font-sans text-xs italic">—</span>
                    ) : (
                      <input
                        type="number"
                        min="0"
                        max={1_000_000_000}
                        value={lvl.smallBlind}
                        onChange={(e) =>
                          handleUpdateLevelField(index, 'smallBlind', parseFloat(e.target.value) || 0)
                        }
                        className="w-24 rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white text-sm"
                      />
                    )}
                  </td>

                  {/* Big Blind */}
                  <td className="py-2 px-3">
                    {lvl.isBreak ? (
                      <span className="text-slate-600 font-sans text-xs italic">—</span>
                    ) : (
                      <input
                        type="number"
                        min="0"
                        max={1_000_000_000}
                        value={lvl.bigBlind}
                        onChange={(e) =>
                          handleUpdateLevelField(index, 'bigBlind', parseFloat(e.target.value) || 0)
                        }
                        className="w-24 rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white text-sm"
                      />
                    )}
                  </td>

                  {/* Ante */}
                  <td className="py-2 px-3">
                    {lvl.isBreak ? (
                      <span className="text-slate-600 font-sans text-xs italic">—</span>
                    ) : (
                      <input
                        type="number"
                        min="0"
                        max={1_000_000_000}
                        value={lvl.ante}
                        onChange={(e) =>
                          handleUpdateLevelField(index, 'ante', parseFloat(e.target.value) || 0)
                        }
                        className="w-24 rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white text-sm"
                      />
                    )}
                  </td>

                  {/* Duration */}
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      step="any"
                      min="1"
                      max={1440}
                      value={lvl.durationMinutes}
                      onChange={(e) =>
                        handleUpdateLevelField(index, 'durationMinutes', Math.max(0.1, parseFloat(e.target.value) || 1))
                      }
                      className="w-20 rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white text-sm"
                    />
                  </td>

                  {/* Reorder and Delete actions */}
                  <td className="py-2 px-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveLevel(index, 'up')}
                        disabled={index === 0}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-700"
                        title="Move Up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveLevel(index, 'down')}
                        disabled={index === levels.length - 1}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-700"
                        title="Move Down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateLevel(index)}
                        className="p-1 text-slate-400 hover:text-emerald-400 rounded hover:bg-slate-700"
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLevel(index)}
                        className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-700"
                        title="Delete Level"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Action bar to add level or break */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddLevel}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 text-sm shadow-md transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Level</span>
            </button>
            <button
              type="button"
              onClick={handleInsertBreak}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white font-semibold px-4 py-2 text-sm shadow-md transition-colors"
            >
              <Coffee className="h-4 w-4" />
              <span>Insert Break</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAndClose}
              className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2 text-sm shadow-md"
            >
              Save Schedule
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
