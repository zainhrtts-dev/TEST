/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RegistryItem {
  name: string;
  status: 'Active' | 'Inactive';
}

// List of preloaded Default Positions from User Request
export const DEFAULT_POSITIONS: string[] = [
  "Sanitary Inspector",
  "Deputy Manager Operation And Supply Chain",
  "Store Helper",
  "Media Management Officer",
  "Complaint Management Officer",
  "Deputy Manager Fleet And Workshop",
  "Cook",
  "Monitoring Coordinator",
  "Office Coordinator",
  "MC Complaint Coordinator",
  "Project Director",
  "DC Office Complaint Officer",
  "Work Shop Incharge",
  "MTO HR",
  "Office Boy (DC Office)",
  "Sanitary Supervisor",
  "Helper",
  "DEO",
  "MTO Operations",
  "Sweeper",
  "Front Desk Officer",
  "Project Manager",
  "MTO Fleet",
  "IT Assistant",
  "Deputy Manager IT",
  "Office Boy",
  "Computer Operator",
  "Project Coordinator",
  "Sanitary Worker",
  "Supervisor Transfer Station",
  "Driver LTV",
  "Driver HTV",
  "Deputy Manager HR",
  "Driver",
  "Ground Man",
  "Supervisor Dumpsite",
  "AM Operation",
  "Supervisor",
  "Store Keeper",
  "MTO",
  "Assistant Supervisor",
  "Fleet Supervisor",
  "HR Executive",
  "AM Finance",
  "Gardener",
  "Admin Officer"
];

// List of preloaded Default Departments
export const DEFAULT_DEPARTMENTS: string[] = [
  "Operations",
  "Logistics",
  "Procurement & Supply Chain",
  "Information Technology",
  "HR & Administration",
  "Finance & Accounts",
  "Fleet & Workshop",
  "Managing Director Office"
];

// List of preloaded Default Areas
export const DEFAULT_AREAS: string[] = [
  "Lahore Cantt",
  "Gulberg Lahore",
  "Raiwind",
  "Iqbal Town",
  "Samanabad",
  "Nishtar Town",
  "Shalimar Lahore",
  "Wagah Town",
  "Ravi Town",
  "Data Gunj Bakhsh Town"
];

const STORAGE_KEY_POSITIONS = 'swiss_ledger_positions_v3';
const STORAGE_KEY_DEPARTMENTS = 'swiss_ledger_departments_v3';
const STORAGE_KEY_AREAS = 'swiss_ledger_areas_v3';

/**
 * Positions/Designations CRUD
 */
export function getRegistryPositions(): RegistryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_POSITIONS);
    if (!raw) {
      // Lazy init with defaults
      const items: RegistryItem[] = DEFAULT_POSITIONS.map(name => ({ name, status: 'Active' }));
      saveRegistryPositions(items);
      return items;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to read registry positions", error);
    return DEFAULT_POSITIONS.map(name => ({ name, status: 'Active' }));
  }
}

export function saveRegistryPositions(items: RegistryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_POSITIONS, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save registry positions", error);
  }
}

export function getActivePositions(): string[] {
  return getRegistryPositions()
    .filter(item => item.status === 'Active')
    .map(item => item.name);
}

export function getAllPositions(): string[] {
  return getRegistryPositions().map(item => item.name);
}

/**
 * Departments CRUD
 */
export function getRegistryDepartments(): RegistryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEPARTMENTS);
    if (!raw) {
      const items: RegistryItem[] = DEFAULT_DEPARTMENTS.map(name => ({ name, status: 'Active' }));
      saveRegistryDepartments(items);
      return items;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to read registry departments", error);
    return DEFAULT_DEPARTMENTS.map(name => ({ name, status: 'Active' }));
  }
}

export function saveRegistryDepartments(items: RegistryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_DEPARTMENTS, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save registry departments", error);
  }
}

export function getActiveDepartments(): string[] {
  return getRegistryDepartments()
    .filter(item => item.status === 'Active')
    .map(item => item.name);
}

export function getAllDepartments(): string[] {
  return getRegistryDepartments().map(item => item.name);
}

/**
 * Areas CRUD
 */
export function getRegistryAreas(): RegistryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AREAS);
    if (!raw) {
      const items: RegistryItem[] = DEFAULT_AREAS.map(name => ({ name, status: 'Active' }));
      saveRegistryAreas(items);
      return items;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to read registry areas", error);
    return DEFAULT_AREAS.map(name => ({ name, status: 'Active' }));
  }
}

export function saveRegistryAreas(items: RegistryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_AREAS, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save registry areas", error);
  }
}

export function getActiveAreas(): string[] {
  return getRegistryAreas()
    .filter(item => item.status === 'Active')
    .map(item => item.name);
}

export function getAllAreas(): string[] {
  return getRegistryAreas().map(item => item.name);
}
