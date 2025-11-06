import { useState } from 'react';
import type { Project, Requirement, Locale } from '../types';
import { t } from '../i18n';
import { createRequirement, updateProjectTimestamp, isValidHttpUrl } from '../utils/models';
import Modal from './Modal';

interface RequirementsSectionProps {
  project: Project;
  lang: Locale;
  onUpdate: (project: Project) => void;
  onSuccess: (message: string) => void;
  onError?: (message: string) => void;
}

export default function RequirementsSection({ project, lang, onUpdate, onSuccess }: RequirementsSectionProps) {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Form state
  const [titulo, setTitulo] = useState('');
  const [type, setType] = useState<Requirement['type']>('Story');
  const [status, setStatus] = useState<Requirement['status']>('Draft');
  const [link, setLink] = useState('');
  const [descricao, setDescricao] = useState('');
  const [error, setError] = useState('');

  const openNew = () => {
    setEditingId(null);
    setTitulo('');
    setType('Story');
    setStatus('Draft');
    setLink('');
    setDescricao('');
    setError('');
    setShowModal(true);
  };

  const openEdit = (req: Requirement) => {
    setEditingId(req.id);
    setTitulo(req.titulo);
    setType(req.type);
    setStatus(req.status);
    setLink(req.link);
    setDescricao(req.descricao);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (titulo.length < 4) {
      setError(t('rq.title.min', lang));
      return;
    }
    if (!type) {
      setError(t('rq.type.required', lang));
      return;
    }
    if (link && !isValidHttpUrl(link)) {
      setError(t('rq.link.invalid', lang));
      return;
    }

    const updated = { ...project };

    if (editingId) {
      const idx = updated.requerimentos.findIndex((r) => r.id === editingId);
      if (idx >= 0) {
        updated.requerimentos[idx] = {
          ...updated.requerimentos[idx],
          titulo,
          type,
          status,
          link,
          descricao,
          atualizadoEm: new Date().toISOString(),
        };
      }
    } else {
      const newReq = createRequirement(titulo, type, status, link, descricao);
      updated.requerimentos.unshift(newReq);
    }

    updateProjectTimestamp(updated);
    onUpdate(updated);
    setShowModal(false);
    onSuccess(editingId ? 'Requerimento atualizado com sucesso!' : 'Requerimento criado com sucesso!');
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = (mode: 'unlink' | 'cascade') => {
    if (!deletingId) return;

    const hasCts = project.casosTeste.some((ct) => ct.requirementId === deletingId);
    
    const updated = { ...project };
    
    if (hasCts && mode === 'cascade') {
      // Excluir também os CTs
      updated.casosTeste = updated.casosTeste.filter((ct) => ct.requirementId !== deletingId);
    } else if (hasCts && mode === 'unlink') {
      // Apenas desvincular
      updated.casosTeste = updated.casosTeste.map((ct) =>
        ct.requirementId === deletingId ? { ...ct, requirementId: '' } : ct
      );
    }
    
    updated.requerimentos = updated.requerimentos.filter((r) => r.id !== deletingId);
    updateProjectTimestamp(updated);
    onUpdate(updated);
    setShowDeleteConfirm(false);
    setDeletingId(null);
    onSuccess('Requerimento excluído com sucesso!');
  };

  const filtered = (project?.requerimentos || [])
    .filter((r) => !filterType || r.type === filterType)
    .filter((r) => !filterStatus || r.status === filterStatus);

  return (
    <section className="mb-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl font-bold">{t('requirements.title', lang)}</h2>
        
        <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="select text-sm h-9"
          >
            <option value="">{t('filters.type', lang)}: {t('filters.any', lang)}</option>
            <option value="Epic">Epic</option>
            <option value="Story">Story</option>
            <option value="Task">Task</option>
            <option value="Bug">Bug</option>
            <option value="Outro">Outro</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="select text-sm h-9"
          >
            <option value="">{t('filters.status', lang)}: {t('filters.any', lang)}</option>
            <option value="Draft">Draft</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Approved">Approved</option>
          </select>

          <button onClick={openNew} className="btn-secondary whitespace-nowrap">
            + {t('requirements.new', lang)}
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <p className="text-muted text-center py-12">
            {(project?.requerimentos || []).length === 0
              ? 'Nenhum requerimento ainda. Clique em "Novo Requerimento" para começar.'
              : 'Nenhum requerimento corresponde aos filtros.'}
          </p>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">{t('common.title', lang)}</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">{t('common.link', lang)}</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filtered.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-mono">{req.id}</td>
                    <td className="px-4 py-3 text-sm">{req.titulo}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-primary/10 text-primary dark:bg-primary-dark/20 dark:text-primary-dark">
                        {req.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                          req.status === 'Approved'
                            ? 'bg-success/10 text-success dark:bg-success-dark/20 dark:text-success-dark'
                            : req.status === 'In Progress'
                            ? 'bg-warning/10 text-warning dark:bg-warning-dark/20 dark:text-warning-dark'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {req.link && (
                        <a
                          href={req.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary dark:text-primary-dark hover:underline"
                        >
                          Link →
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => openEdit(req)}
                          className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-dark"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(req.id)}
                          className="text-sm text-gray-600 dark:text-gray-400 hover:text-danger dark:hover:text-danger-dark"
                          title="Excluir"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="card max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto scrollbar-thin">
            <h3 className="text-xl font-bold mb-4">
              {editingId ? 'Editar Requerimento' : t('requirements.new', lang)}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">{t('common.title', lang)} *</label>
                <input
                  type="text"
                  className="input"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  required
                  minLength={4}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Type *</label>
                  <select
                    className="select"
                    value={type}
                    onChange={(e) => setType(e.target.value as Requirement['type'])}
                    required
                  >
                    <option value="Epic">Epic</option>
                    <option value="Story">Story</option>
                    <option value="Task">Task</option>
                    <option value="Bug">Bug</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div>
                  <label className="label">Status *</label>
                  <select
                    className="select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Requirement['status'])}
                  >
                    <option value="Draft">Draft</option>
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">{t('common.link', lang)}</label>
                <input
                  type="url"
                  className="input"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="label">{t('common.description', lang)}</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  maxLength={2000}
                />
              </div>

              {error && (
                <div className="text-sm text-danger dark:text-danger-dark bg-danger/10 dark:bg-danger-dark/20 px-3 py-2 rounded">
                  {error}
                </div>
              )}

              <div className="flex gap-3 justify-end pt-2">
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
        onClose={() => {
          setShowDeleteConfirm(false);
          setDeletingId(null);
        }}
        variant="custom"
        title="Excluir Requerimento"
      >
        {project.casosTeste.some((ct) => ct.requirementId === deletingId) ? (
          <div className="space-y-4">
            <p className="text-gray-700 dark:text-gray-300">
              Este requerimento está vinculado a <strong>{project.casosTeste.filter((ct) => ct.requirementId === deletingId).length} caso(s) de teste</strong>.
            </p>
            <p className="text-sm text-muted">Escolha uma ação:</p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                  confirmDelete('unlink');
                }}
                className="btn-secondary justify-center"
              >
                🔗 Apenas Desvincular CTs
              </button>
              <button 
                onClick={() => {
                  confirmDelete('cascade');
                }}
                className="btn-danger justify-center"
              >
                🗑️ Excluir Requerimento e CTs Vinculados
              </button>
              <button 
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeletingId(null);
                }}
                className="btn-secondary justify-center"
              >
                {t('actions.cancel', lang)}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-700 dark:text-gray-300">
              Tem certeza que deseja excluir este requerimento? Esta ação não pode ser desfeita.
            </p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeletingId(null);
                }}
                className="btn-secondary"
              >
                {t('actions.cancel', lang)}
              </button>
              <button 
                onClick={() => {
                  confirmDelete('unlink');
                }}
                className="btn-danger"
              >
                Excluir
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
