// This file provides a modal dialog for adding and customizing chip denominations.

import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { ChipDenomination } from '../../domain/models/chip';
import { ChipPreview } from './ChipPreview';
import { POPULAR_CHIP_COLORS, HOME_GAME_CHIP_PRESET, STANDARD_TOURNAMENT_CHIP_PRESET } from '../../domain/presets/default-chips';
import { Plus, Trash2, RotateCcw } from 'lucide-react';

interface ChipConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  chips: ChipDenomination[];
  onSaveChips: (newChips: ChipDenomination[]) => void;
}

export function ChipConfigModal({
  isOpen,
  onClose,
  chips,
  onSaveChips,
}: ChipConfigModalProps): React.JSX.Element {
  const [currentChips, setCurrentChips] = useState<ChipDenomination[]>(chips);

  // Form state for adding a new custom chip.
  const [newValue, setNewValue] = useState<string>('');
  const [newLabel, setNewLabel] = useState<string>('');
  const [newColor, setNewColor] = useState<string>('#FFFFFF');
  const [newAccent, setNewAccent] = useState<string>('#3B82F6');

  // Sync state when modal opens.
  React.useEffect(() => {
    if (isOpen) {
      setCurrentChips(chips);
    }
  }, [isOpen, chips]);

  function handleAddChip(e: React.FormEvent) {
    e.preventDefault();
    const numericValue = parseFloat(newValue);
    if (isNaN(numericValue) || numericValue <= 0) {
      alert('Please enter a valid positive number for the chip value.');
      return;
    }

    const createdChip: ChipDenomination = {
      id: `chip-${Date.now()}`,
      label: newLabel.trim() || undefined,
      value: numericValue,
      colorHex: newColor,
      accentColorHex: newAccent,
      isActive: true,
    };

    const updated = [...currentChips, createdChip].sort((a, b) => a.value - b.value);
    setCurrentChips(updated);
    setNewValue('');
    setNewLabel('');
  }

  function handleToggleActive(chipId: string) {
    setCurrentChips((prev) =>
      prev.map((c) => (c.id === chipId ? { ...c, isActive: !c.isActive } : c))
    );
  }

  function handleDeleteChip(chipId: string) {
    setCurrentChips((prev) => prev.filter((c) => c.id !== chipId));
  }

  function handleResetToHomeGame() {
    setCurrentChips(HOME_GAME_CHIP_PRESET.map((c) => ({ ...c })));
  }

  function handleResetToTournament() {
    setCurrentChips(STANDARD_TOURNAMENT_CHIP_PRESET.map((c) => ({ ...c })));
  }

  function handleSaveAndClose() {
    onSaveChips(currentChips);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configure Poker Chips" maxWidth="max-w-2xl">
      <div className="space-y-6">
        {/* Preset quick buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Quick Reset:
          </span>
          <div className="flex gap-2">
            <button
              onClick={handleResetToHomeGame}
              className="flex items-center gap-1 text-xs rounded-lg bg-slate-800 px-3 py-1.5 text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Home Preset (1 - 500)</span>
            </button>
            <button
              onClick={handleResetToTournament}
              className="flex items-center gap-1 text-xs rounded-lg bg-slate-800 px-3 py-1.5 text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Casino Preset (25 - 25K)</span>
            </button>
          </div>
        </div>

        {/* Existing chip denominations list */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-300">Active Chip Denominations</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
            {currentChips.map((chip) => (
              <div
                key={chip.id}
                className="flex items-center justify-between rounded-xl bg-slate-800/60 p-3 border border-slate-700/60"
              >
                <div className="flex items-center gap-3">
                  <ChipPreview chip={chip} size="sm" />
                  <div>
                    <div className="font-bold text-white text-base">
                      {chip.value.toLocaleString()}
                    </div>
                    {chip.label && (
                      <div className="text-xs text-slate-400">{chip.label}</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(chip.id)}
                    className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-colors ${
                      chip.isActive
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {chip.isActive ? 'Active' : 'Hidden'}
                  </button>
                  <button
                    onClick={() => handleDeleteChip(chip.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-md hover:bg-slate-700/60"
                    title="Delete chip"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form to add a new custom chip */}
        <form onSubmit={handleAddChip} className="rounded-xl bg-slate-800/40 p-4 border border-slate-700/80 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200">Add New Chip Denomination</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Chip Value (Number)
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                max={1_000_000_000}
                required
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="e.g. 1000 or 0.5"
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-white text-sm focus:outline-hidden focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Optional Label
              </label>
              <input
                type="text"
                maxLength={80}
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Orange or High Roller"
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-white text-sm focus:outline-hidden focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Color selector palette */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Select Color
            </label>
            <div className="flex flex-wrap gap-2 items-center">
              {POPULAR_CHIP_COLORS.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => {
                    setNewColor(c.hex);
                    setNewAccent(c.defaultAccent);
                    if (!newLabel) setNewLabel(c.name);
                  }}
                  className={`h-7 w-7 rounded-full border-2 transition-transform ${
                    newColor === c.hex ? 'scale-125 border-emerald-400 shadow-md' : 'border-slate-600'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}

              <div className="flex items-center gap-1.5 ml-2">
                <span className="text-xs text-slate-400">Custom:</span>
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="h-8 w-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 text-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Chip</span>
          </button>
        </form>

        {/* Modal footer save button */}
        <div className="flex justify-end gap-3 pt-2">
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
            Save Changes
          </button>
        </div>
      </div>
    </Modal>
  );
}
