import { useState } from 'react';
import type { Project, Locale } from '../types';
import { t } from '../i18n';
import Modal from './Modal';
import ImportModal from './ImportModal';

interface ProjectToolbarProps {
  activeProject: Project | null;
  lang: Locale;
  onCreateProject: (nome: string, descricao: string) => void;
  onDeleteProject: () => void;
  onApplyImported: (project: Project) => void;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

export default function ProjectToolbar({
  activeProject,
  lang,
  onCreateProject,
  onDeleteProject,
  onApplyImported,
  onSuccess,
  onError,
}: ProjectToolbarProps) {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    onCreateProject(nome.trim(), descricao.trim());
    setShowModal(false);
    setNome('');
    setDescricao('');
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDeleteProject();
    setShowDeleteConfirm(false);
  };

  return (
    <>
      {activeProject && (
        <div className="card p-4 mb-6 bg-gradient-to-r from-primary/5 to-transparent dark:from-primary-dark/5 border-l-4 border-primary dark:border-primary-dark">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted uppercase tracking-wide mb-1">Projeto Ativo</div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{activeProject.nome}</h2>
              {activeProject.descricao && (
                <p className="text-sm text-muted mt-1">{activeProject.descricao}</p>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowImport(true)} className="btn-primary">📤 Importar</button>
              <button onClick={handleDelete} className="btn-danger">
                🗑️ Excluir Projeto
              </button>
            </div>
          </div>
        </div>
      )}

      {!activeProject && (
        <div className="flex gap-3 mb-6">
          <button onClick={() => setShowModal(true)} className="btn-success">
            {t('project.new', lang)}
          </button>
          <button onClick={() => setShowImport(true)} className="btn-primary">📤 Importar</button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="card max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">{t('project.new', lang)}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">{t('project.name', lang)}</label>
                <input
                  type="text"
                  className="input"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="label">{t('project.description', lang)}</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  {t('actions.cancel', lang)}
                </button>
                <button type="submit" className="btn-primary">
                  {t('actions.save', lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        variant="confirm"
        title="Excluir Projeto"
        message={`Tem certeza que deseja excluir o projeto "${activeProject?.nome}"? Esta ação não pode ser desfeita e todos os requerimentos e casos de teste serão perdidos.`}
        confirmLabel="Excluir Projeto"
        cancelLabel={t('actions.cancel', lang)}
        confirmVariant="danger"
        onConfirm={confirmDelete}
      />

      {showImport && (
        <ImportModal
          lang={lang}
          activeProject={activeProject}
          onApply={(proj) => {
            onApplyImported(proj);
            setShowImport(false);
          }}
          onClose={() => setShowImport(false)}
          onSuccess={(msg) => onSuccess?.(msg)}
          onError={(msg) => onError?.(msg)}
        />
      )}
    </>
  );
}
