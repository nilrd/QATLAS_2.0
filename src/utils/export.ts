import type { Project, Locale } from '../types';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

// PDF Export (Seção 8.1)
export async function exportToPDF(project: Project, lang: Locale, _theme: 'light' | 'dark', filename: string): Promise<void> {
  const doc = new jsPDF();
  
  // Logo (baseado no tema invertido: site claro -> logo dark; site escuro -> logo white)
  const logoPath = _theme === 'dark' ? '/logo_qatlas_white.png' : '/logo_qatlas_dark.png';
  try {
    const dataUrl = await loadImageAsDataURL(logoPath);
    // desenha o logo no topo
    doc.addImage(dataUrl, 'PNG', 20, 8, 36, 12);
  } catch {
    // se falhar, segue sem logo
  }
  
  // Header
  doc.setFontSize(16);
  doc.text(project.nome, 60, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(128);
  const now = new Date().toLocaleString(lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es-ES' : 'en-US');
  doc.text(`Gerado em: ${now}`, 20, 30);
  
  // Resumo por Status
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text('Resumo por Status', 20, 45);
  
  const metrics = {
    total: project.casosTeste.length,
    executed: project.casosTeste.filter(ct => ct.executed).length,
    passed: project.casosTeste.filter(ct => ct.statusExecucao === 'Passed').length,
    failed: project.casosTeste.filter(ct => ct.statusExecucao === 'Failed').length,
    blocked: project.casosTeste.filter(ct => ct.statusExecucao === 'Blocked').length,
  };
  
  doc.setFontSize(10);
  let y = 55;
  doc.text(`Total: ${metrics.total}`, 20, y);
  doc.text(`Executados: ${metrics.executed}`, 20, y + 7);
  doc.text(`Passaram: ${metrics.passed}`, 20, y + 14);
  doc.text(`Falharam: ${metrics.failed}`, 20, y + 21);
  doc.text(`Impedidos: ${metrics.blocked}`, 20, y + 28);
  
  // Tabela de CTs
  y = 95;
  doc.setFontSize(12);
  doc.text('Casos de Teste', 20, y);
  y += 6;

  // Cabeçalho da tabela
  const headers = ['ID', 'Suite', 'Descrição', 'Status', 'Req'];
  const colsX = [20, 42, 70, 165, 190];
  doc.setFontSize(9);
  doc.setTextColor(255);
  doc.setFillColor(60, 60, 60);
  doc.rect(18, y - 4, 174, 8, 'F');
  headers.forEach((h, i) => doc.text(h, colsX[i], y));
  doc.setTextColor(0);
  y += 6;

  // Linhas
  doc.setFontSize(8);
  const maxY = 280;
  for (const ct of project.casosTeste) {
    const req = project.requerimentos.find(r => r.id === ct.requirementId);
    const desc = (ct.descricao || '').trim() || '-';
    const wrapped = doc.splitTextToSize(desc, 90); // largura ~90 para coluna Descrição
    const rowHeight = Math.max(6, wrapped.length * 4);

    // Quebra de página
    if (y + rowHeight > maxY) {
      doc.addPage();
      y = 20;
      // redesenha cabeçalho
      doc.setFontSize(9);
      doc.setTextColor(255);
      doc.setFillColor(60, 60, 60);
      doc.rect(18, y - 4, 174, 8, 'F');
      headers.forEach((h, i) => doc.text(h, colsX[i], y));
      doc.setTextColor(0);
      y += 6;
      doc.setFontSize(8);
    }

    // Conteúdo da linha
    doc.text(ct.id, colsX[0], y);
    doc.text(ct.suite || '-', colsX[1], y);
    doc.text(wrapped as unknown as string, colsX[2], y);
    doc.text(ct.statusExecucao, colsX[3], y);
    doc.text(req?.id || '-', colsX[4], y);

    // opcional: linhas divisórias
    y += rowHeight + 2;
  }
  
  doc.save(`${filename}.pdf`);
}

// XML Export (Seção 8.2)
export function exportToXML(project: Project, filename: string): void {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += `<project name="${escapeXml(project.nome)}">\n`;
  
  project.requerimentos.forEach(req => {
    xml += `  <requirement id="${req.id}" type="${req.type}" status="${req.status}">\n`;
    
    const linkedCTs = project.casosTeste.filter(ct => ct.requirementId === req.id);
    linkedCTs.forEach(ct => {
      xml += `    <testcase id="${ct.id}" suite="${escapeXml(ct.suite)}" status="${ct.statusExecucao}" mode="${ct.modoEscrita}" aptAutomation="${ct.aptAutomacao}">\n`;
      xml += `      <description>${escapeXml(ct.descricao)}</description>\n`;
      xml += `      <expected>${escapeXml(ct.expected)}</expected>\n`;
      xml += `      <actual>${escapeXml(ct.actual)}</actual>\n`;
      xml += `    </testcase>\n`;
    });
    
    xml += `  </requirement>\n`;
  });
  
  // CTs sem requerimento
  const orphanCTs = project.casosTeste.filter(ct => !ct.requirementId);
  if (orphanCTs.length > 0) {
    xml += `  <orphan-testcases>\n`;
    orphanCTs.forEach(ct => {
      xml += `    <testcase id="${ct.id}" suite="${escapeXml(ct.suite)}" status="${ct.statusExecucao}" mode="${ct.modoEscrita}" aptAutomation="${ct.aptAutomacao}">\n`;
      xml += `      <description>${escapeXml(ct.descricao)}</description>\n`;
      xml += `      <expected>${escapeXml(ct.expected)}</expected>\n`;
      xml += `      <actual>${escapeXml(ct.actual)}</actual>\n`;
      xml += `    </testcase>\n`;
    });
    xml += `  </orphan-testcases>\n`;
  }
  
  xml += '</project>';
  
  downloadFile(`${filename}.xml`, xml, 'text/xml');
}

// XLSX Export (Seção 8.3)
export async function exportToXLSX(project: Project, filename: string): Promise<void> {
  const wb = XLSX.utils.book_new();
  
  // Aba 1: Casos de Teste
  const casosData = project.casosTeste.map(ct => {
    const req = project.requerimentos.find(r => r.id === ct.requirementId);
    return {
      'ID': ct.id,
      'Suite': ct.suite,
      'Descrição': ct.descricao,
      'Esperado': ct.expected,
      'Real': ct.actual,
      'Status': ct.statusExecucao,
      'Executado': ct.executed ? 'Sim' : 'Não',
      'Impedido': ct.statusExecucao === 'Blocked' ? 'Sim' : 'Não',
      'Motivo': ct.blockedReason || '',
      'Requerimento': ct.requirementId || '-',
      'Type Req': req?.type || '-',
      'Status Req': req?.status || '-',
      'Link': req?.link || '-',
      'Modo': ct.modoEscrita,
      'Apto': ct.aptAutomacao ? 'Sim' : 'Não',
      'Tags': ct.tags?.join(', ') || '',
    };
  });
  
  const wsCasos = XLSX.utils.json_to_sheet(casosData);
  
  // Cores automáticas (TODO: aplicar formatação condicional se possível)
  XLSX.utils.book_append_sheet(wb, wsCasos, 'Casos');
  
  // Aba 2: Resumo
  const metrics = {
    total: project.casosTeste.length,
    executed: project.casosTeste.filter(ct => ct.executed).length,
    passed: project.casosTeste.filter(ct => ct.statusExecucao === 'Passed').length,
    failed: project.casosTeste.filter(ct => ct.statusExecucao === 'Failed').length,
    blocked: project.casosTeste.filter(ct => ct.statusExecucao === 'Blocked').length,
  };
  
  const resumoData = [
    { 'Métrica': 'Total', 'Valor': metrics.total },
    { 'Métrica': 'Executados', 'Valor': metrics.executed },
    { 'Métrica': 'Passaram', 'Valor': metrics.passed },
    { 'Métrica': 'Falharam', 'Valor': metrics.failed },
    { 'Métrica': 'Impedidos', 'Valor': metrics.blocked },
    { 'Métrica': 'Gerado em', 'Valor': new Date().toISOString() },
  ];
  
  const wsResumo = XLSX.utils.json_to_sheet(resumoData);
  XLSX.utils.book_append_sheet(wb, wsResumo, 'Resumo');
  
  // Aba 3: Requerimentos
  const reqsData = project.requerimentos.map(req => ({
    'ID': req.id,
    'Título': req.titulo,
    'Tipo': req.type,
    'Status': req.status,
    'Link': req.link,
    'Descrição': req.descricao,
  }));
  
  const wsReqs = XLSX.utils.json_to_sheet(reqsData);
  XLSX.utils.book_append_sheet(wb, wsReqs, 'Requerimentos');
  
  // Download
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

// JSON Export
export function exportToJSON(project: Project, filename: string): void {
  const json = JSON.stringify(project, null, 2);
  downloadFile(`${filename}.json`, json, 'application/json');
}

// Helper functions
function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function loadImageAsDataURL(path: string): Promise<string> {
  const res = await fetch(path);
  if (!res.ok) throw new Error('Logo not found');
  const blob = await res.blob();
  return await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}
