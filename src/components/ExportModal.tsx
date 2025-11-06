import { useState } from 'react';
import type { Project, Locale } from '../types';
import Modal from './Modal';
import { exportToPDF, exportToXML, exportToXLSX, exportToJSON } from '../utils/export';

interface ExportModalProps {
  project: Project;
  lang: Locale;
  theme: 'light' | 'dark';
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

type ExportFormat = 'pdf' | 'xml' | 'xlsx' | 'json';

export default function ExportModal({ project, lang, theme, onClose, onSuccess, onError }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
  const now = new Date();
  const ymd = now.toISOString().slice(0,10).replace(/-/g, '');
  const hm = String(now.getHours()).padStart(2,'0') + String(now.getMinutes()).padStart(2,'0');
  const scope = 'Projeto';
  const filename = `${project.nome}_${scope}_${ymd}-${hm}`;

      switch (selectedFormat) {
        case 'pdf':
          await exportToPDF(project, lang, theme, filename);
          break;
        case 'xml':
          exportToXML(project, filename);
          break;
        case 'xlsx':
          await exportToXLSX(project, filename);
          break;
        case 'json':
          exportToJSON(project, filename);
          break;
      }

      onSuccess(`Exportado com sucesso: ${filename}.${selectedFormat}`);
      onClose();
    } catch (err) {
      onError(`Erro ao exportar: ${(err as Error).message}`);
    } finally {
      setExporting(false);
    }
  };

  const formats: { id: ExportFormat; icon: string; name: string; desc: string }[] = [
    { id: 'pdf', icon: '📄', name: 'PDF', desc: 'Relatório formatado com logo e tabelas' },
    { id: 'xml', icon: '📋', name: 'XML', desc: 'Estrutura hierárquica para integração' },
    { id: 'xlsx', icon: '📊', name: 'Excel (XLSX)', desc: '3 abas: Casos, Resumo, Requerimentos' },
    { id: 'json', icon: '💾', name: 'JSON', desc: 'Backup completo do projeto' },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      variant="custom"
      title="📤 Exportar Projeto"
      maxWidth="md"
    >
      <div className="space-y-6">
        <p className="text-sm text-muted">
          Escolha o formato de exportação para <strong>{project.nome}</strong>
        </p>

        {/* Format Selection */}
        <div className="space-y-3">
          {formats.map((format) => (
            <button
              key={format.id}
              onClick={() => setSelectedFormat(format.id)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                selectedFormat === format.id
                  ? 'border-primary dark:border-primary-dark bg-primary/10 dark:bg-primary-dark/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary-dark'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl">{format.icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {format.name}
                  </div>
                  <div className="text-sm text-muted mt-1">{format.desc}</div>
                </div>
                {selectedFormat === format.id && (
                  <span className="text-primary dark:text-primary-dark">✓</span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Info */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm">
          <div className="flex items-start gap-2">
            <span>ℹ️</span>
            <div className="text-muted">
              <strong>Total:</strong> {project.casosTeste.length} caso(s) de teste, {project.requerimentos.length} requerimento(s)
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={onClose} disabled={exporting} className="btn-secondary">
            Cancelar
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn-primary disabled:opacity-50"
          >
            {exporting ? '⏳ Exportando...' : '📥 Exportar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
