import { useState } from 'react';
import type { Locale, Project } from '../types';
// import Modal from './Modal';
import { detectAndParse, mergeProjects } from '../utils/import';

interface ImportModalProps {
  lang: Locale;
  activeProject: Project | null;
  onApply: (project: Project) => void; // apply merged or new project
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export default function ImportModal({ /* lang,*/ activeProject, onApply, onClose, onSuccess, onError }: ImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [reportText, setReportText] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const { project, report } = await detectAndParse(file);
      const { merged, report: mergeReport } = mergeProjects(activeProject, project);
      const summary = `Import: created=${report.created}, updated=${report.updated}, skipped=${report.skipped}; Merge: created=${mergeReport.created}, updated=${mergeReport.updated}`;
      setReportText(summary);
      onApply(merged);
      onSuccess('Importação concluída com sucesso');
      onClose();
    } catch (err) {
      onError(`Falha na importação: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="card max-w-lg w-full p-6">
        <h3 className="text-xl font-bold mb-2">Importar Projeto/Dados</h3>
        <p className="text-sm text-muted mb-4">Formatos suportados: JSON, XLSX, CSV, XML, .feature</p>

        <div className="space-y-4">
          <div
            className={`border-2 border-dashed rounded p-6 text-center cursor-pointer transition-colors ${isDragging ? 'border-primary bg-primary/5 dark:border-primary-dark dark:bg-primary-dark/10' : 'border-gray-300 dark:border-gray-700'}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => document.getElementById('import-file-input')?.click()}
            role="button"
            aria-label="Solte o arquivo para importar ou clique para selecionar"
          >
            <div className="text-sm text-muted">
              Arraste e solte o arquivo aqui, ou clique para selecionar
            </div>
            {file && (
              <div className="mt-2 text-xs">
                Arquivo selecionado: <span className="font-medium">{file.name}</span>
              </div>
            )}
          </div>

          <input id="import-file-input" type="file" accept=".json,.xlsx,.xls,.csv,.xml,.feature" onChange={handleFile} className="hidden" />

          {reportText && (
            <div className="text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded">
              {reportText}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button className="btn-secondary" onClick={onClose} disabled={loading}>Cancelar</button>
            <button className="btn-primary" onClick={handleImport} disabled={!file || loading}>
              {loading ? 'Importando…' : 'Importar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
