import { useState } from 'react';
import type { Project, TestCase, Locale } from '../types';
import { t } from '../i18n';
import {
  createTestCase,
  updateProjectTimestamp,
  renumberCts,
} from '../utils/models';
import Modal from './Modal';
import AutoResizeTextarea from './AutoResizeTextarea';
import StepsEditor from './StepsEditor';
import FeatureGenerator from './FeatureGenerator';

interface TestCasesSectionProps {
  project: Project;
  lang: Locale;
  onUpdate: (project: Project) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export default function TestCasesSection({ project, lang, onUpdate, onSuccess, onError }: TestCasesSectionProps) {
  const [filterSuite, setFilterSuite] = useState('');
  const [filterReq, setFilterReq] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterAptos, setFilterAptos] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingStepsTC, setEditingStepsTC] = useState<TestCase | null>(null);
  const [showFeatureGen, setShowFeatureGen] = useState(false);
  const [selectedForFeature, setSelectedForFeature] = useState<string[]>([]);

  const handleAddNew = () => {
    setShowPromptModal(true);
  };

  const handlePromptConfirm = (suite: string) => {
    const updated = { 
      ...project,
      casosTeste: [...project.casosTeste]
    };
    
    const newCt = createTestCase(
      updated.casosTeste,
      suite,
      '',
      '',
      '',
      'Gherkin',
      true,
      []
    );
    updated.casosTeste.push(newCt);
    updateProjectTimestamp(updated);
    onUpdate(updated);
    onSuccess('Caso de teste criado com sucesso!');
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (!deletingId) return;

    const updated = { 
      ...project,
      casosTeste: [...project.casosTeste]
    };
    const filtered = updated.casosTeste.filter((ct) => ct.id !== deletingId);
    updated.casosTeste = renumberCts(filtered);
    updateProjectTimestamp(updated);
    onUpdate(updated);
    setShowDeleteConfirm(false);
    setDeletingId(null);
    onSuccess('Caso de teste excluído com sucesso!');
  };

  const handleSaveSteps = (updatedTC: TestCase) => {
    const updated = { 
      ...project,
      casosTeste: [...project.casosTeste]
    };
    const idx = updated.casosTeste.findIndex((ct) => ct.id === updatedTC.id);
    if (idx >= 0) {
      updated.casosTeste[idx] = updatedTC;
      updateProjectTimestamp(updated);
      onUpdate(updated);
      setEditingStepsTC(null);
      onSuccess('Passos salvos com sucesso!');
    }
  };

  const handleCellUpdate = (id: string, field: keyof TestCase, value: any) => {
    const updated = { 
      ...project,
      casosTeste: [...project.casosTeste]
    };
    const idx = updated.casosTeste.findIndex((ct) => ct.id === id);
    if (idx >= 0) {
      updated.casosTeste[idx] = {
        ...updated.casosTeste[idx],
        [field]: value,
        atualizadoEm: new Date().toISOString(),
      };
      updateProjectTimestamp(updated);
      onUpdate(updated);
    }
  };

  const handleStatusChange = (id: string, status: TestCase['statusExecucao']) => {
    const updated = { 
      ...project,
      casosTeste: [...project.casosTeste]
    };
    const idx = updated.casosTeste.findIndex((ct) => ct.id === id);
    if (idx < 0) return;
    
    const ct = updated.casosTeste[idx];
    
    // V-02: Blocked requires reason
    if (status === 'Blocked' && (!ct.actual || ct.actual.trim().length === 0)) {
      onError('Para marcar como Impedido, primeiro preencha o campo "Real" com o motivo');
      return;
    }
    
    // V-01: Passed/Failed requires executed=true
    const executed = status !== 'Not Executed';
    
    updated.casosTeste[idx] = {
      ...ct,
      statusExecucao: status,
      executed,
      blockedReason: status === 'Blocked' ? ct.actual : ct.blockedReason,
      atualizadoEm: new Date().toISOString(),
    };
    
    updateProjectTimestamp(updated);
    onUpdate(updated);
  };

  const filtered = (project?.casosTeste || [])
    .filter((ct) => !filterSuite || ct.suite.toLowerCase().includes(filterSuite.toLowerCase()))
    .filter((ct) => !filterReq || ct.requirementId === filterReq)
    .filter((ct) => !filterStatus || ct.statusExecucao === filterStatus)
    .filter((ct) => {
      if (!filterType) return true;
      const req = project.requerimentos.find(r => r.id === ct.requirementId);
      return req ? req.type === filterType : false;
    })
    .filter((ct) => !filterAptos || ct.aptAutomacao);

  const handleGenerateFeature = () => {
    // Se não houver seleção, usar todos os filtrados
    if (selectedForFeature.length === 0) {
      if (filtered.length === 0) {
        onError('Nenhum caso de teste para gerar .feature');
        return;
      }
      setSelectedForFeature(filtered.map((ct) => ct.id));
    }
    setShowFeatureGen(true);
  };

  const getSelectedCTs = (): TestCase[] => {
    const ids = selectedForFeature.length > 0 ? selectedForFeature : filtered.map((ct) => ct.id);
    return project.casosTeste.filter((ct) => ids.includes(ct.id));
  };

  return (
    <section className="animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl font-bold">💡 {t('tests.title', lang)}</h2>
        <div className="flex gap-2">
          <button
            onClick={handleGenerateFeature}
            disabled={filtered.length === 0}
            className="btn-primary whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            title="Gerar arquivos .feature para automação BDD"
          >
            🥒 Gerar BDD
          </button>
          <button onClick={handleAddNew} className="btn-success whitespace-nowrap">
            + Novo CT
          </button>
        </div>
      </div>

      {/* Compact Filters */}
      <div className="card p-3 mb-3">
        <div className="flex gap-2 flex-wrap items-center">
          <input
            type="text"
            className="input text-sm h-8 flex-1 min-w-[150px]"
            value={filterSuite}
            onChange={(e) => setFilterSuite(e.target.value)}
            placeholder="🔍 Filtrar Suite..."
          />
          <select
            value={filterReq}
            onChange={(e) => setFilterReq(e.target.value)}
            className="text-sm h-8 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark transition-colors min-w-[180px]"
            style={{ width: 'auto' }}
          >
            <option value="">Todos os Req.</option>
            {(project?.requerimentos || []).map((req) => (
              <option key={req.id} value={req.id} title={`${req.id} - ${req.titulo}`}>
                {req.id} - {req.titulo.length > 20 ? req.titulo.substring(0, 20) + '...' : req.titulo}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-sm h-8 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark transition-colors min-w-[190px]"
            style={{ width: 'auto' }}
          >
            <option value="">Todos os Status</option>
            <option value="Not Executed">❌ Não Executado</option>
            <option value="Passed">✅ Passou</option>
            <option value="Failed">❌ Falhou</option>
            <option value="Blocked">⚠️ Impedido</option>
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-sm h-8 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark transition-colors min-w-[170px]"
            style={{ width: 'auto' }}
          >
            <option value="">Todos os Tipos</option>
            {Array.from(new Set((project?.requerimentos || []).map(r => r.type))).map((tp) => (
              <option key={tp} value={tp}>{tp}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded bg-gray-50 dark:bg-gray-800/50 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors whitespace-nowrap">
            <input type="checkbox" className="w-4 h-4" checked={filterAptos} onChange={(e) => setFilterAptos(e.target.checked)} />
            <span>Aptos</span>
          </label>
        </div>
      </div>

      {/* Excel-like Table */}
      <div className="card overflow-hidden border border-gray-300 dark:border-gray-600">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted mb-4">
              {(project?.casosTeste || []).length === 0
                ? 'Nenhum caso de teste cadastrado.'
                : 'Nenhum resultado encontrado com os filtros atuais.'}
            </p>
            {(project?.casosTeste || []).length === 0 && (
              <button onClick={handleAddNew} className="btn-success">
                + Criar Primeiro CT
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100 dark:bg-gray-800 sticky top-0">
                <tr>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-16">CT</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-32">Suite</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold min-w-[200px]">Caso de Teste</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold min-w-[150px]">Esperado</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold min-w-[150px]">Real</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-28">Status</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-20">Req</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-24">{t('ct.mode', lang)}</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-16">{t('ct.apt', lang)}</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-32">{t('ct.tags', lang)}</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-20">{t('ct.steps', lang)}</th>
                  <th className="border border-gray-300 dark:border-gray-600 px-2 py-2 text-xs font-bold w-12">🗑️</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tc) => {
                  return (
                    <tr key={tc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1 text-xs font-mono font-semibold text-center bg-gray-50 dark:bg-gray-800/30">
                        {tc.id}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <input
                          type="text"
                          className="w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded px-1 py-0.5 text-sm"
                          value={tc.suite}
                          onChange={(e) => handleCellUpdate(tc.id, 'suite', e.target.value)}
                          placeholder="Nome da suite"
                        />
                      </td>
                      <td className="align-top border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <AutoResizeTextarea
                          value={tc.descricao}
                          onChange={(val) => handleCellUpdate(tc.id, 'descricao', val)}
                          placeholder="Descrição do teste"
                          minRows={1}
                          maxHeight={220}
                        />
                      </td>
                      <td className="align-top border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <AutoResizeTextarea
                          value={tc.expected}
                          onChange={(val) => handleCellUpdate(tc.id, 'expected', val)}
                          placeholder="Resultado esperado"
                          minRows={1}
                          maxHeight={220}
                        />
                      </td>
                      <td className="align-top border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <AutoResizeTextarea
                          value={tc.actual}
                          onChange={(val) => handleCellUpdate(tc.id, 'actual', val)}
                          placeholder="Resultado real"
                          minRows={1}
                          maxHeight={220}
                        />
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <select
                          className="w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded px-1 py-0.5 text-xs font-medium"
                          value={tc.statusExecucao}
                          onChange={(e) => handleStatusChange(tc.id, e.target.value as TestCase['statusExecucao'])}
                          style={{
                            color: tc.statusExecucao === 'Passed' ? '#10b981' : 
                                   tc.statusExecucao === 'Failed' ? '#ef4444' :
                                   tc.statusExecucao === 'Blocked' ? '#f59e0b' : '#6b7280'
                          }}
                        >
                          <option value="Not Executed">❌ Não Exec.</option>
                          <option value="Passed" style={{ color: '#10b981' }}>✅ Passou</option>
                          <option value="Failed" style={{ color: '#ef4444' }}>❌ Falhou</option>
                          <option value="Blocked" style={{ color: '#f59e0b' }}>⚠️ Impedido</option>
                        </select>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <select
                          className="w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded px-1 py-0.5 text-xs"
                          value={tc.requirementId}
                          onChange={(e) => handleCellUpdate(tc.id, 'requirementId', e.target.value)}
                        >
                          <option value="">-</option>
                          {(project?.requerimentos || []).map((req) => (
                            <option key={req.id} value={req.id}>
                              {req.id}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <select
                          className="w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded px-1 py-0.5 text-xs"
                          value={tc.modoEscrita}
                          onChange={(e) => handleCellUpdate(tc.id, 'modoEscrita', e.target.value)}
                        >
                          <option value="Gherkin">🥒 Gherkin</option>
                          <option value="StepByStep">📝 Step by Step</option>
                        </select>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1 text-center">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                          checked={tc.aptAutomacao}
                          onChange={(e) => handleCellUpdate(tc.id, 'aptAutomacao', e.target.checked)}
                          title="Apto para automação"
                        />
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">
                        <div className="flex flex-wrap gap-1">
                          {tc.tags && tc.tags.length > 0 ? (
                            tc.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-primary/10 text-primary dark:bg-primary-dark/20 dark:text-primary-dark"
                              >
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-muted">-</span>
                          )}
                        </div>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1 text-center">
                        <button
                          className="text-xs text-primary dark:text-primary-dark hover:underline"
                          onClick={() => setEditingStepsTC(tc)}
                          title="Editar passos"
                        >
                          {tc.steps && tc.steps.length > 0 ? `${tc.steps.length}` : '➕'}
                        </button>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1 text-center">
                        <button
                          onClick={() => handleDelete(tc.id)}
                          className="text-danger dark:text-danger-dark hover:opacity-70"
                          title="Excluir"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-2 text-xs text-muted">
        💡 Dica: Clique nas células para editar diretamente, como no Excel. Para marcar como Impedido, preencha o campo "Real" com o motivo.
      </div>

      <Modal
        isOpen={showPromptModal}
        onClose={() => setShowPromptModal(false)}
        variant="prompt"
        title="Novo Caso de Teste"
        message="Digite o nome da Suite:"
        placeholder="Ex: Login, Cadastro, Checkout..."
        confirmLabel="Criar"
        cancelLabel={t('actions.cancel', lang)}
        onConfirm={handlePromptConfirm}
      />

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setDeletingId(null);
        }}
        variant="confirm"
        title="Confirmar Exclusão"
        message={t('msg.confirm.delete', lang)}
        confirmLabel="Excluir"
        cancelLabel={t('actions.cancel', lang)}
        confirmVariant="danger"
        onConfirm={confirmDelete}
      />

      {editingStepsTC && (
        <StepsEditor
          testCase={editingStepsTC}
          lang={lang}
          onSave={handleSaveSteps}
          onClose={() => setEditingStepsTC(null)}
        />
      )}

      {showFeatureGen && (
        <FeatureGenerator
          project={project}
          selectedCTs={getSelectedCTs()}
          lang={lang}
          onClose={() => {
            setShowFeatureGen(false);
            setSelectedForFeature([]);
          }}
          onSuccess={onSuccess}
          onError={onError}
        />
      )}

      {/* Floating Action Button - Quick Add CT */}
      {(project?.casosTeste || []).length > 0 && (
        <button
          onClick={handleAddNew}
          className="fixed bottom-8 right-8 w-14 h-14 bg-success hover:bg-success-dark dark:bg-success-dark dark:hover:bg-success text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center text-2xl font-bold z-40 hover:scale-110"
          title="Adicionar novo caso de teste"
          aria-label="Adicionar novo CT"
        >
          +
        </button>
      )}
    </section>
  );
}
