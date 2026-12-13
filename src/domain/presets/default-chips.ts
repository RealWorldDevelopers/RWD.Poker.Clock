// This file defines ready-to-use chip sets and color palettes.

import { ChipDenomination } from '../models/chip';

// Standard home game chip values provided by the user.
// Uses micro-stake values: 1, 5, 10, 25, 100, and 500.
export const HOME_GAME_CHIP_PRESET: ChipDenomination[] = [
  {
    id: 'chip-white-1',
    label: 'White',
    value: 1,
    colorHex: '#FFFFFF',
    accentColorHex: '#3B82F6',
    isActive: true,
  },
  {
    id: 'chip-red-5',
    label: 'Red',
    value: 5,
    colorHex: '#DC2626',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-blue-10',
    label: 'Blue',
    value: 10,
    colorHex: '#2563EB',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-green-25',
    label: 'Green',
    value: 25,
    colorHex: '#047857',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-black-100',
    label: 'Black',
    value: 100,
    colorHex: '#0F172A',
    accentColorHex: '#F59E0B',
    isActive: true,
  },
  {
    id: 'chip-purple-500',
    label: 'Purple',
    value: 500,
    colorHex: '#7C3AED',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
];

// Classic tournament chip values starting from 25.
export const STANDARD_TOURNAMENT_CHIP_PRESET: ChipDenomination[] = [
  {
    id: 'chip-green-25',
    label: 'Green',
    value: 25,
    colorHex: '#047857',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-black-100',
    label: 'Black',
    value: 100,
    colorHex: '#1E293B',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-purple-500',
    label: 'Purple',
    value: 500,
    colorHex: '#8B5CF6',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-yellow-1000',
    label: 'Yellow',
    value: 1000,
    colorHex: '#EAB308',
    accentColorHex: '#1E293B',
    isActive: true,
  },
  {
    id: 'chip-orange-5000',
    label: 'Orange',
    value: 5000,
    colorHex: '#F97316',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
  {
    id: 'chip-pink-25000',
    label: 'Pink',
    value: 25000,
    colorHex: '#EC4899',
    accentColorHex: '#FFFFFF',
    isActive: true,
  },
];

// Palette of popular chip colors users can pick from when adding chips.
export const POPULAR_CHIP_COLORS = [
  { name: 'White', hex: '#FFFFFF', defaultAccent: '#3B82F6' },
  { name: 'Red', hex: '#EF4444', defaultAccent: '#FFFFFF' },
  { name: 'Blue', hex: '#3B82F6', defaultAccent: '#FFFFFF' },
  { name: 'Green', hex: '#047857', defaultAccent: '#FFFFFF' },
  { name: 'Black', hex: '#1E293B', defaultAccent: '#F59E0B' },
  { name: 'Purple', hex: '#8B5CF6', defaultAccent: '#FFFFFF' },
  { name: 'Yellow', hex: '#EAB308', defaultAccent: '#1E293B' },
  { name: 'Orange', hex: '#F97316', defaultAccent: '#FFFFFF' },
  { name: 'Pink', hex: '#EC4899', defaultAccent: '#FFFFFF' },
  { name: 'Teal', hex: '#14B8A6', defaultAccent: '#FFFFFF' },
  { name: 'Brown', hex: '#78350F', defaultAccent: '#FFFFFF' },
  { name: 'Grey', hex: '#64748B', defaultAccent: '#FFFFFF' },
];

// Creates a fresh copy of the default chip set.
export function createDefaultChips(): ChipDenomination[] {
  return HOME_GAME_CHIP_PRESET.map((chip) => ({ ...chip }));
}
