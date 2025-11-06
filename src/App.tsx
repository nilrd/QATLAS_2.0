import { useState, useEffect } from 'react';
import type { Locale, Theme, UIPreferences, Project } from './types';
import { storage } from './utils/storage';
import { LOCALES } from './i18n';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ProjectToolbar from './components/ProjectToolbar';
import RequirementsSection from './components/RequirementsSection';
import TestCasesSection from './components/TestCasesSection';
import Footer from './components/Footer';
import ToastContainer from './components/Toast';
import { useProjects } from './hooks/useProjects';
import { useToast } from './hooks/useToast';

function App() {
  const [lang, setLang] = useState<Locale>('pt');
  const [theme, setTheme] = useState<Theme>('light');
  
  const { projects, activeProject, setActiveProject, createNewProject, deleteActiveProject } = useProjects();
  const { toasts, dismissToast, success, error } = useToast();

  // Load UI preferences
  useEffect(() => {
    const ui = storage.loadUI();
    const savedLang = ui.lang && LOCALES.includes(ui.lang) ? ui.lang : 'pt';
    const savedTheme = ui.theme || 'light';
    setLang(savedLang);
    setTheme(savedTheme);
  }, []);

  // Apply theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const prefs: UIPreferences = { lang, theme };
    storage.saveUI(prefs);
  }, [theme, lang]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const cycleLang = () => {
    const idx = LOCALES.indexOf(lang);
    setLang(LOCALES[(idx + 1) % LOCALES.length]);
  };

  const handleUpdateProject = (updated: Project) => {
    const newProjects = projects.map((p: Project) => (p.id === updated.id ? updated : p));
    storage.saveProjects(newProjects);
    // Update active project with the updated data
    setActiveProject(updated);
    // V-07: Aviso de consumo de LocalStorage
    try {
      const bytes = ((): number => {
        let total = 0;
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          const value = localStorage.getItem(key!);
          total += (key?.length || 0) * 2 + (value?.length || 0) * 2;
        }
        return total;
      })();
      const limitWarn = 4.7 * 1024 * 1024; // ~4.7MB
      if (bytes > limitWarn) {
        error('Espaço local quase cheio. Exporte/limpe dados.');
      }
    } catch {
      // ignore quota check errors
    }
  };

  const applyImportedProject = (proj: Project) => {
    // If there is an active project, merge replacement by id or add as new active
    if (activeProject) {
      // Replace by id if same, else add new and set active
      const exists = projects.some((p: Project) => p.id === proj.id);
      const newList = exists
        ? projects.map((p: Project) => (p.id === proj.id ? proj : p))
        : [proj, ...projects];
      storage.saveProjects(newList);
      setActiveProject(proj);
    } else {
      const newList = [proj, ...projects];
      storage.saveProjects(newList);
      setActiveProject(proj);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      
      <Header
        project={activeProject}
        lang={lang}
        theme={theme}
        onToggleTheme={toggleTheme}
        onCycleLang={cycleLang}
      />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        <ProjectToolbar
          activeProject={activeProject}
          lang={lang}
          onCreateProject={createNewProject}
          onDeleteProject={deleteActiveProject}
          onApplyImported={applyImportedProject}
          onSuccess={success}
          onError={error}
        />

        {activeProject && (
          <>
            <Dashboard project={activeProject} lang={lang} />
            
            <RequirementsSection 
              project={activeProject} 
              lang={lang} 
              onUpdate={handleUpdateProject}
              onSuccess={success}
              onError={error}
            />

            <TestCasesSection 
              project={activeProject} 
              lang={lang} 
              onUpdate={handleUpdateProject}
              onSuccess={success}
              onError={error}
            />
          </>
        )}

        {!activeProject && (
          <div className="text-center py-20">
            <div className="mb-6">
              <img
                src={theme === 'dark' ? '/logo_qatlas_dark.png' : '/logo_qatlas_white.png'}
                alt="QAtlas"
                className="h-24 w-auto mx-auto opacity-50"
              />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Bem-vindo ao QAtlas
            </h2>
            <p className="text-muted mb-6">
              Crie um novo projeto para começar a gerenciar seus casos de teste
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
