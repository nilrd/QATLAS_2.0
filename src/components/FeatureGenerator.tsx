import { useState } from 'react';
import JSZip from 'jszip';
import type { Project, TestCase, Locale, GherkinStep } from '../types';
import { GH_KEYWORDS } from '../i18n';
import { slugify, isGherkinStep, convertSbsToGherkin } from '../utils/models';
import Modal from './Modal';

interface FeatureGeneratorProps {
  project: Project;
  selectedCTs: TestCase[];
  lang: Locale;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

interface FeatureOptions {
  bgSuite: boolean;
  scenarioMode: 'auto' | 'scenario' | 'outline';
  extraTags: string;
}

export default function FeatureGenerator({ project, selectedCTs, lang, onClose, onSuccess, onError }: FeatureGeneratorProps) {
  const [options, setOptions] = useState<FeatureOptions>({
    bgSuite: true,
    scenarioMode: 'auto',
    extraTags: '',
  });

  // V-06: Filtrar apenas CTs aptos para automação
  const aptCTs = selectedCTs.filter((ct) => ct.aptAutomacao);
  const ignoredCTs = selectedCTs.filter((ct) => !ct.aptAutomacao);

  // Sanitização básica para conteúdo do .feature
  const normalizeQuotes = (s: string) => s
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'");
  const stripHtml = (s: string) => s.replace(/<[^>]+>/g, ' ');
  const stripMarkdown = (s: string) => s.replace(/[*_`~>#\[\]]/g, ' ');
  const collapseSpaces = (s: string) => s.replace(/\s+/g, ' ').trim();
  const sanitize = (s: string) => collapseSpaces(stripMarkdown(stripHtml(normalizeQuotes(String(s || '')))));

  const generateFeatureContent = (ct: TestCase): string => {
    const kw = GH_KEYWORDS[lang];
  const lines: string[] = [];

    // Tags
    const projectSlug = slugify(project.nome);
    const suiteSlug = slugify(ct.suite);
    const req = project.requerimentos.find((r) => r.id === ct.requirementId);
    
    let tags = `@projeto:${projectSlug} @suite:${suiteSlug} @ct:${ct.id.toLowerCase()}`;
    if (req) {
      tags += ` @req:${req.id.toLowerCase()} @reqStatus:${req.status.replace(' ', '')}`;
    }
    if (ct.tags && ct.tags.length > 0) {
      tags += ' ' + ct.tags.map((t) => `@${slugify(t)}`).join(' ');
    }
    if (options.extraTags) {
      tags += ' ' + options.extraTags.split(',').map((t) => `@${slugify(t.trim())}`).join(' ');
    }
    lines.push(tags);

    // Feature
  lines.push(`${kw.Feature}: ${sanitize(ct.suite)} – ${sanitize(ct.descricao || 'Casos de teste')}`);
    lines.push('');

    // Background (se habilitado e houver steps de Background)
    if (options.bgSuite && ct.steps.length > 0) {
      const bgSteps = (ct.steps as GherkinStep[]).filter((s) => isGherkinStep(s) && s.type === 'Background');
      if (bgSteps.length > 0) {
        lines.push(`${kw.Background}:`);
        bgSteps.forEach((step) => {
          lines.push(`  ${kw.Given} ${step.text}`);
        });
        lines.push('');
      }
    }

    // Scenario ou Scenario Outline
    const isOutline = options.scenarioMode === 'outline' || 
                     (options.scenarioMode === 'auto' && ct.parametrizavel && ct.exemplos.length > 0);

    if (isOutline) {
      lines.push(`${kw.ScenarioOutline}: ${ct.id} – ${sanitize(ct.descricao)}`);
    } else {
      lines.push(`${kw.Scenario}: ${ct.id} – ${sanitize(ct.descricao)}`);
    }

    // Steps
    if (ct.steps.length > 0) {
      let gherkinSteps: GherkinStep[] = [];
      const hasNonGherkin = ct.steps.some((s) => !isGherkinStep(s));
      if (ct.modoEscrita === 'StepByStep' && hasNonGherkin) {
        // Reclassificação básica SBS -> Gherkin
        gherkinSteps = convertSbsToGherkin(ct.steps as any);
      } else {
        gherkinSteps = (ct.steps as GherkinStep[]);
      }

      const nonBgSteps = gherkinSteps.filter((s) => s.type !== 'Background');
      nonBgSteps.forEach((step) => {
        const keyword = kw[step.type] || step.type;
        lines.push(`  ${keyword} ${sanitize(step.text)}`);
      });
    } else {
      // Fallback se não houver steps
      if (ct.expected) {
        lines.push(`  ${kw.When} o usuário executa a ação`);
        lines.push(`  ${kw.Then} ${sanitize(ct.expected)}`);
      }
    }

    // Examples (se Scenario Outline)
    if (isOutline && ct.exemplos.length > 0) {
      lines.push('');
      lines.push(`  ${kw.Examples}:`);
      
      const headers = Object.keys(ct.exemplos[0]);
      lines.push(`    | ${headers.join(' | ')} |`);
      
      ct.exemplos.forEach((ex) => {
        const values = headers.map((h) => ex[h] || '');
        lines.push(`    | ${values.join(' | ')} |`);
      });
    }

    return lines.join('\n');
  };

  const handleDownload = () => {
    if (aptCTs.length === 0) {
      onError('Nenhum caso de teste apto para automação selecionado.');
      return;
    }

    try {
      if (aptCTs.length === 1) {
        // Download individual
        const ct = aptCTs[0];
        const content = generateFeatureContent(ct);
        const filename = `${ct.id}_${slugify(ct.suite)}.feature`;
        downloadFile(filename, content);
        onSuccess(`Arquivo ${filename} gerado com sucesso!`);
      } else {
        // Download múltiplo em ZIP
        const zip = new JSZip();
        aptCTs.forEach((ct) => {
          const content = generateFeatureContent(ct);
          const filename = `${ct.id}_${slugify(ct.suite)}.feature`;
          zip.file(filename, content);
        });
        zip.generateAsync({ type: 'blob' }).then((blob) => {
          const zipName = `${slugify(project.nome)}_features.zip`;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = zipName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          onSuccess(`${aptCTs.length} arquivos .feature compactados em ${zipName}`);
        });
      }
      onClose();
    } catch (err) {
      onError('Erro ao gerar arquivos .feature: ' + (err as Error).message);
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      variant="custom"
      title="🥒 Gerar Arquivos .feature"
      maxWidth="xl"
    >
      <div className="space-y-6">
        {/* V-06: Lista de CTs ignorados */}
        {ignoredCTs.length > 0 && (
          <div className="bg-warning/10 dark:bg-warning-dark/20 border border-warning dark:border-warning-dark rounded-lg p-4">
            <h4 className="font-semibold text-warning dark:text-warning-dark mb-2">
              ⚠️ {ignoredCTs.length} CT(s) ignorado(s)
            </h4>
            <p className="text-sm text-muted mb-2">
              Os seguintes casos de teste não estão aptos para automação e serão ignorados:
            </p>
            <ul className="text-sm space-y-1">
              {ignoredCTs.map((ct) => (
                <li key={ct.id} className="text-muted">
                  • {ct.id} - {ct.descricao}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Info */}
        <div className="bg-primary/10 dark:bg-primary-dark/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">✅</span>
            <div>
              <h4 className="font-semibold text-primary dark:text-primary-dark">
                {aptCTs.length} caso(s) de teste apto(s)
              </h4>
              <p className="text-sm text-muted mt-1">
                {aptCTs.map((ct) => ct.id).join(', ')}
              </p>
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-4">
          <h4 className="font-semibold">Opções de Geração</h4>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.bgSuite}
              onChange={(e) => setOptions({ ...options, bgSuite: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm">
              <strong>Background por Suite</strong> - Agrupar passos de contexto
            </span>
          </label>

          <div>
            <label className="label">Modo de Scenario</label>
            <select
              value={options.scenarioMode}
              onChange={(e) => setOptions({ ...options, scenarioMode: e.target.value as any })}
              className="select"
            >
              <option value="auto">Automático (Outline se parametrizável)</option>
              <option value="scenario">Sempre Scenario</option>
              <option value="outline">Sempre Scenario Outline</option>
            </select>
          </div>

          <div>
            <label className="label">Tags Extras (separadas por vírgula)</label>
            <input
              type="text"
              value={options.extraTags}
              onChange={(e) => setOptions({ ...options, extraTags: e.target.value })}
              placeholder="smoke, regression, priority-high"
              className="input"
            />
          </div>
        </div>

        {/* Preview */}
        {aptCTs.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Pré-visualização ({aptCTs[0].id})</h4>
            <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs scrollbar-thin max-h-[300px]">
              {generateFeatureContent(aptCTs[0])}
            </pre>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button
            onClick={handleDownload}
            disabled={aptCTs.length === 0}
            className="btn-success disabled:opacity-50 disabled:cursor-not-allowed"
          >
            📥 Baixar {aptCTs.length > 1 ? `${aptCTs.length} arquivos` : 'arquivo'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
