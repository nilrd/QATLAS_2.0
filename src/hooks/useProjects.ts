import { useState, useEffect } from 'react';
import type { Project } from '../types';
import { storage } from '../utils/storage';
import { createProject as modelCreateProject } from '../utils/models';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProjectState] = useState<Project | null>(null);

  // Load projects on mount
  useEffect(() => {
    const loaded = storage.loadProjects();
    setProjects(loaded);
    const activeId = storage.getActiveProjectId();
    const active = loaded.find((p) => p.id === activeId) || null;
    setActiveProjectState(active);
  }, []);

  const setActiveProject = (project: Project | null) => {
    setActiveProjectState(project);
    storage.setActiveProjectId(project?.id || null);
    if (project) {
      const updated = projects.map((p) => (p.id === project.id ? project : p));
      setProjects(updated);
      storage.saveProjects(updated);
    }
  };

  const createNewProject = (nome: string, descricao = '') => {
    const newProj = modelCreateProject(nome, descricao);
    const updated = [newProj, ...projects];
    setProjects(updated);
    setActiveProjectState(newProj);
    storage.setActiveProjectId(newProj.id);
    storage.saveProjects(updated);
  };

  const deleteActiveProject = () => {
    if (!activeProject) return;
    const updated = projects.filter((p) => p.id !== activeProject.id);
    setProjects(updated);
    setActiveProjectState(null);
    storage.setActiveProjectId(null);
    storage.saveProjects(updated);
  };

  return {
    projects,
    activeProject,
    setActiveProject,
    createNewProject,
    deleteActiveProject,
  };
}
