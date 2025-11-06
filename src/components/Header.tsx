import type { Project, Locale, Theme } from '../types';
import { useState } from 'react';
import ExportModal from './ExportModal';
import ToastContainer, { type ToastData } from './Toast';

interface HeaderProps {
  project: Project | null;
  lang: Locale;
  theme: Theme;
  onToggleTheme: () => void;
  onCycleLang: () => void;
}

export default function Header({ project, lang, theme, onToggleTheme, onCycleLang }: HeaderProps) {
  const [showExportModal, setShowExportModal] = useState(false);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = (type: 'success' | 'error', message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message, duration: type === 'error' ? 5000 : 3000 }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const langFlags: Record<string, string> = {
    pt: '/pt_br.png',
    en: '/en.png',
    es: '/es.png',
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 transition-colors shadow-sm">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4 max-w-7xl">
        <div className="flex items-center gap-4">
          <img
            src={theme === 'dark' ? '/logo_qatlas_dark.png' : '/logo_qatlas_white.png'}
            alt="QAtlas"
            className="h-12 w-auto"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          {project && (
            <div className="hidden sm:block">
              <div className="text-xs text-muted uppercase tracking-wide">Projeto</div>
              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                {project.nome}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {project && (
            <button
              onClick={() => setShowExportModal(true)}
              className="btn-primary hidden sm:flex items-center gap-2"
              title="Exportar projeto"
            >
              📥 Exportar
            </button>
          )}
          
          <button
            onClick={onToggleTheme}
            className="btn-secondary w-10 h-10 flex items-center justify-center"
            aria-label="Toggle theme"
            title="Alternar tema"
          >
            {theme === 'dark' ? '🌙' : '☀️'}
          </button>

          <button
            onClick={onCycleLang}
            className="btn-secondary w-10 h-10 flex items-center justify-center p-0 overflow-hidden"
            aria-label="Change language"
            title="Trocar idioma"
          >
            <img
              src={langFlags[lang]}
              alt={lang.toUpperCase()}
              className="w-6 h-auto"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.textContent = lang.toUpperCase();
              }}
            />
          </button>
        </div>
      </div>
      
      {showExportModal && project && (
        <ExportModal
          project={project}
          lang={lang}
          theme={theme}
          onClose={() => setShowExportModal(false)}
          onSuccess={(msg) => addToast('success', msg)}
          onError={(msg) => addToast('error', msg)}
        />
      )}
      
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </header>
  );
}
