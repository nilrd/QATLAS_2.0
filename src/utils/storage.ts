import type { Project, UIPreferences } from '../types';

const LS_KEY_PROJECTS = 'qatlas.projects';
const LS_KEY_ACTIVE = 'qatlas.activeProject';
const LS_KEY_UI = 'qatlas.ui';

export const storage = {
  loadProjects(): Project[] {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY_PROJECTS) || '[]');
    } catch {
      return [];
    }
  },

  saveProjects(projects: Project[]): void {
    localStorage.setItem(LS_KEY_PROJECTS, JSON.stringify(projects));
  },

  getActiveProjectId(): string | null {
    return localStorage.getItem(LS_KEY_ACTIVE);
  },

  setActiveProjectId(id: string | null): void {
    if (id) {
      localStorage.setItem(LS_KEY_ACTIVE, id);
    } else {
      localStorage.removeItem(LS_KEY_ACTIVE);
    }
  },

  loadUI(): Partial<UIPreferences> {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY_UI) || '{}');
    } catch {
      return {};
    }
  },

  saveUI(prefs: UIPreferences): void {
    localStorage.setItem(LS_KEY_UI, JSON.stringify(prefs));
  },
};

export function estimateUsageBytes(): number {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key!);
    total += (key?.length || 0) * 2 + (value?.length || 0) * 2;
  }
  return total;
}
