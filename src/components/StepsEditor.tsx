import { useState } from 'react';
import type { TestCase, Locale, GherkinStep, SbsStep } from '../types';
import { convertSbsToGherkin, convertGherkinToSbs, validateGherkin } from '../utils/models';
import Modal from './Modal';

interface StepsEditorProps {
  testCase: TestCase;
  lang: Locale;
  onSave: (updatedTC: TestCase) => void;
  onClose: () => void;
}

export default function StepsEditor({ testCase, lang, onSave, onClose }: StepsEditorProps) {
  const [currentMode, setCurrentMode] = useState<TestCase['modoEscrita']>(testCase.modoEscrita);
  const [steps, setSteps] = useState(testCase.steps);
  const [showConversionModal, setShowConversionModal] = useState(false);
  const [pendingMode, setPendingMode] = useState<TestCase['modoEscrita'] | null>(null);
  const [conversionPreview, setConversionPreview] = useState<any[]>([]);
  const [error, setError] = useState('');

  const handleModeChange = (newMode: TestCase['modoEscrita']) => {
    if (steps.length === 0) {
      // Sem steps, pode trocar direto
      setCurrentMode(newMode);
      return;
    }

    // Com steps, mostrar modal de conversão
    setPendingMode(newMode);
    
    if (newMode === 'Gherkin' && currentMode === 'StepByStep') {
      // StepByStep → Gherkin
      const preview = convertSbsToGherkin(steps as SbsStep[]);
      setConversionPreview(preview);
    } else if (newMode === 'StepByStep' && currentMode === 'Gherkin') {
      // Gherkin → StepByStep
      const preview = convertGherkinToSbs(steps as GherkinStep[]);
      setConversionPreview(preview);
    }
    
    setShowConversionModal(true);
  };

  const confirmConversion = () => {
    if (pendingMode) {
      setCurrentMode(pendingMode);
      setSteps(conversionPreview);
      setPendingMode(null);
      setShowConversionModal(false);
    }
  };

  const cancelConversion = () => {
    setPendingMode(null);
    setConversionPreview([]);
    setShowConversionModal(false);
  };

  const handleSave = () => {
    setError('');

    // V-04: Validação Gherkin
    if (currentMode === 'Gherkin' && steps.length > 0) {
      const validationError = validateGherkin(steps as GherkinStep[]);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    // V-05: Alerta StepByStep sem verificação
    if (currentMode === 'StepByStep' && steps.length > 0) {
      const hasVerify = (steps as SbsStep[]).some((s) => s.verify);
      if (!hasVerify) {
        // Apenas alerta, não bloqueia
        if (!confirm('⚠️ Nenhum passo foi marcado como verificação. Deseja salvar mesmo assim?')) {
          return;
        }
      }
    }

    const updated: TestCase = {
      ...testCase,
      modoEscrita: currentMode,
      steps,
      atualizadoEm: new Date().toISOString(),
    };

    onSave(updated);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
      <div className="card max-w-4xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto scrollbar-thin">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold">✏️ Editor de Passos - {testCase.id}</h3>
            <p className="text-sm text-muted mt-1">{testCase.descricao}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            ✕
          </button>
        </div>

        {/* Mode Selector */}
        <div className="mb-6 flex gap-4">
          <button
            onClick={() => handleModeChange('Gherkin')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
              currentMode === 'Gherkin'
                ? 'border-primary dark:border-primary-dark bg-primary/10 dark:bg-primary-dark/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary-dark'
            }`}
          >
            <div className="text-2xl mb-1">🥒</div>
            <div className="font-semibold">Gherkin</div>
            <div className="text-xs text-muted">Given/When/Then</div>
          </button>
          <button
            onClick={() => handleModeChange('StepByStep')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
              currentMode === 'StepByStep'
                ? 'border-primary dark:border-primary-dark bg-primary/10 dark:bg-primary-dark/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary-dark'
            }`}
          >
            <div className="text-2xl mb-1">📝</div>
            <div className="font-semibold">Step by Step</div>
            <div className="text-xs text-muted">Lista ordenada</div>
          </button>
        </div>

        {/* Editor Area */}
        <div className="mb-6 min-h-[300px]">
          {currentMode === 'Gherkin' ? (
            <GherkinEditor steps={steps as GherkinStep[]} onChange={setSteps} lang={lang} />
          ) : (
            <StepByStepEditor steps={steps as SbsStep[]} onChange={setSteps} />
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 text-sm text-danger dark:text-danger-dark bg-danger/10 dark:bg-danger-dark/20 px-3 py-2 rounded">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button onClick={handleSave} className="btn-primary">
            💾 Salvar Passos
          </button>
        </div>
      </div>

      {/* Conversion Modal */}
      <Modal
        isOpen={showConversionModal}
        onClose={cancelConversion}
        variant="custom"
        title={`Converter para ${pendingMode === 'Gherkin' ? 'Gherkin' : 'Step by Step'}`}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted">
            Pré-visualização da conversão. Você pode ajustar os passos após confirmar.
          </p>
          
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 max-h-[400px] overflow-y-auto scrollbar-thin">
            {pendingMode === 'Gherkin' ? (
              <div className="space-y-2">
                {(conversionPreview as GherkinStep[]).map((step, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <span className="font-mono text-sm font-semibold text-primary dark:text-primary-dark min-w-[80px]">
                      {step.type}
                    </span>
                    <span className="text-sm">{step.text}</span>
                  </div>
                ))}
              </div>
            ) : (
              <ol className="space-y-2 list-decimal list-inside">
                {(conversionPreview as SbsStep[]).map((step, idx) => (
                  <li key={idx} className="text-sm">
                    {step.text}
                    {step.verify && <span className="ml-2 text-xs text-success dark:text-success-dark">✓ Verificação</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button onClick={cancelConversion} className="btn-secondary">
              Cancelar
            </button>
            <button onClick={confirmConversion} className="btn-primary">
              Confirmar Conversão
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Placeholder components - will implement full functionality next
function GherkinEditor({ steps, onChange }: { steps: GherkinStep[]; onChange: (s: any[]) => void; lang: Locale }) {
  const [localSteps, setLocalSteps] = useState<GherkinStep[]>(steps);

  const addStep = (type: GherkinStep['type']) => {
    const newStep: GherkinStep = { type, text: '' };
    const updated = [...localSteps, newStep];
    setLocalSteps(updated);
    onChange(updated);
  };

  const updateStep = (index: number, text: string) => {
    const updated = [...localSteps];
    updated[index] = { ...updated[index], text };
    setLocalSteps(updated);
    onChange(updated);
  };

  const updateStepType = (index: number, type: GherkinStep['type']) => {
    const updated = [...localSteps];
    updated[index] = { ...updated[index], type };
    setLocalSteps(updated);
    onChange(updated);
  };

  const deleteStep = (index: number) => {
    const updated = localSteps.filter((_, i) => i !== index);
    setLocalSteps(updated);
    onChange(updated);
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === localSteps.length - 1) return;

    const updated = [...localSteps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
    setLocalSteps(updated);
    onChange(updated);
  };

  const typeColors = {
    Background: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
    Given: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    When: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
    Then: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
    And: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <span className="text-sm font-medium text-muted self-center mr-2">Adicionar:</span>
        <button
          onClick={() => addStep('Background')}
          className="px-3 py-1.5 text-xs font-medium rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:opacity-80"
        >
          Background
        </button>
        <button
          onClick={() => addStep('Given')}
          className="px-3 py-1.5 text-xs font-medium rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:opacity-80"
        >
          Given
        </button>
        <button
          onClick={() => addStep('When')}
          className="px-3 py-1.5 text-xs font-medium rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:opacity-80"
        >
          When
        </button>
        <button
          onClick={() => addStep('Then')}
          className="px-3 py-1.5 text-xs font-medium rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:opacity-80"
        >
          Then
        </button>
        <button
          onClick={() => addStep('And')}
          className="px-3 py-1.5 text-xs font-medium rounded bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:opacity-80"
        >
          And
        </button>
      </div>

      {/* Steps List */}
      <div className="space-y-2 min-h-[200px]">
        {localSteps.length === 0 ? (
          <div className="text-center py-12 text-muted border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <div className="text-2xl mb-2">🥒</div>
            <p>Nenhum passo ainda. Use a toolbar acima para adicionar.</p>
          </div>
        ) : (
          localSteps.map((step, index) => (
            <div
              key={index}
              className="flex gap-2 items-start p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary-dark transition-colors"
            >
              {/* Type Selector */}
              <select
                value={step.type}
                onChange={(e) => updateStepType(index, e.target.value as GherkinStep['type'])}
                className={`px-2 py-1 text-xs font-semibold rounded border-0 ${typeColors[step.type]}`}
              >
                <option value="Background">Background</option>
                <option value="Given">Given</option>
                <option value="When">When</option>
                <option value="Then">Then</option>
                <option value="And">And</option>
              </select>

              {/* Text Input */}
              <input
                type="text"
                value={step.text}
                onChange={(e) => updateStep(index, e.target.value)}
                placeholder="Descreva o passo..."
                className="flex-1 px-2 py-1 text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded"
                autoFocus={index === localSteps.length - 1 && !step.text}
              />

              {/* Actions */}
              <div className="flex gap-1">
                <button
                  onClick={() => moveStep(index, 'up')}
                  disabled={index === 0}
                  className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Mover para cima"
                >
                  ⬆️
                </button>
                <button
                  onClick={() => moveStep(index, 'down')}
                  disabled={index === localSteps.length - 1}
                  className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Mover para baixo"
                >
                  ⬇️
                </button>
                <button
                  onClick={() => deleteStep(index)}
                  className="p-1 text-danger dark:text-danger-dark hover:opacity-70"
                  title="Excluir"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function StepByStepEditor({ steps, onChange }: { steps: SbsStep[]; onChange: (s: any[]) => void }) {
  const [localSteps, setLocalSteps] = useState<SbsStep[]>(steps);

  const addStep = () => {
    const newStep: SbsStep = { text: '', verify: false };
    const updated = [...localSteps, newStep];
    setLocalSteps(updated);
    onChange(updated);
  };

  const updateStep = (index: number, text: string) => {
    const updated = [...localSteps];
    updated[index] = { ...updated[index], text };
    setLocalSteps(updated);
    onChange(updated);
  };

  const toggleVerify = (index: number) => {
    const updated = [...localSteps];
    updated[index] = { ...updated[index], verify: !updated[index].verify };
    setLocalSteps(updated);
    onChange(updated);
  };

  const deleteStep = (index: number) => {
    const updated = localSteps.filter((_, i) => i !== index);
    setLocalSteps(updated);
    onChange(updated);
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === localSteps.length - 1) return;

    const updated = [...localSteps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
    setLocalSteps(updated);
    onChange(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addStep();
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Button */}
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-muted">Lista de Passos</h4>
        <button
          onClick={addStep}
          className="btn-secondary text-sm"
        >
          + Adicionar Passo
        </button>
      </div>

      {/* Steps List */}
      <div className="space-y-2 min-h-[200px]">
        {localSteps.length === 0 ? (
          <div className="text-center py-12 text-muted border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <div className="text-2xl mb-2">�</div>
            <p>Nenhum passo ainda. Clique em "Adicionar Passo" para começar.</p>
          </div>
        ) : (
          <ol className="space-y-2 list-none">
            {localSteps.map((step, index) => (
              <li
                key={index}
                className="flex gap-2 items-start p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary-dark transition-colors"
              >
                {/* Number */}
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-primary/10 dark:bg-primary-dark/20 text-primary dark:text-primary-dark text-xs font-bold">
                  {index + 1}
                </span>

                {/* Text Input */}
                <input
                  type="text"
                  value={step.text}
                  onChange={(e) => updateStep(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e)}
                  placeholder="Descreva o passo... (Enter para novo)"
                  className="flex-1 px-2 py-1 text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded"
                  autoFocus={index === localSteps.length - 1 && !step.text}
                />

                {/* Verify Checkbox */}
                <label className="flex items-center gap-1 cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={step.verify}
                    onChange={() => toggleVerify(index)}
                    className="w-4 h-4 rounded border-gray-300 text-success focus:ring-success"
                  />
                  <span className="text-xs text-muted whitespace-nowrap">
                    {step.verify ? '✓ Verificação' : 'É verificação?'}
                  </span>
                </label>

                {/* Actions */}
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => moveStep(index, 'up')}
                    disabled={index === 0}
                    className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Mover para cima"
                  >
                    ⬆️
                  </button>
                  <button
                    onClick={() => moveStep(index, 'down')}
                    disabled={index === localSteps.length - 1}
                    className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Mover para baixo"
                  >
                    ⬇️
                  </button>
                  <button
                    onClick={() => deleteStep(index)}
                    className="p-1 text-danger dark:text-danger-dark hover:opacity-70"
                    title="Excluir"
                  >
                    🗑️
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {localSteps.length > 0 && (
        <div className="text-xs text-muted bg-gray-50 dark:bg-gray-800 p-3 rounded">
          💡 Dica: Pressione <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 rounded border">Enter</kbd> para adicionar um novo passo. 
          Marque "É verificação?" para passos que verificam resultados (serão convertidos em <strong>Then</strong> no Gherkin).
        </div>
      )}
    </div>
  );
}
