import * as XLSX from 'xlsx';
import type { Project, Requirement, TestCase, ImportReport } from '../types';

export type SupportedImport = 'json' | 'xlsx' | 'xml' | 'feature' | 'csv';

export async function detectAndParse(file: File): Promise<{ project: Project; report: ImportReport }>{
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext) throw new Error('Arquivo sem extensão.');

  if (ext === 'json') return parseJSON(await file.text());
  if (ext === 'xlsx' || ext === 'xls') return parseXLSX(await file.arrayBuffer());
  if (ext === 'xml') return parseXML(await file.text());
  if (ext === 'csv') return parseCSV(await file.text());
  if (ext === 'feature') return parseFeature(await file.text());

  throw new Error(`Formato não suportado: .${ext}`);
}

export function mergeProjects(base: Project | null, incoming: Project): { merged: Project; report: ImportReport }{
  const report: ImportReport = { created: 0, updated: 0, skipped: 0, notes: [] };
  if (!base) {
    report.created = incoming.requerimentos.length + incoming.casosTeste.length;
    return { merged: incoming, report };
  }

  const reqMap = new Map<string, Requirement>(base.requerimentos.map(r => [r.id, r]));
  const ctMap = new Map<string, TestCase>(base.casosTeste.map(c => [c.id, c]));

  // merge requirements
  for (const r of incoming.requerimentos) {
    if (reqMap.has(r.id)) {
      reqMap.set(r.id, { ...reqMap.get(r.id)!, ...r, atualizadoEm: new Date().toISOString() });
      report.updated++;
    } else {
      reqMap.set(r.id, r);
      report.created++;
    }
  }

  // merge test cases
  for (const c of incoming.casosTeste) {
    if (ctMap.has(c.id)) {
      ctMap.set(c.id, { ...ctMap.get(c.id)!, ...c, atualizadoEm: new Date().toISOString() });
      report.updated++;
    } else {
      ctMap.set(c.id, c);
      report.created++;
    }
  }

  const merged: Project = {
    ...base,
    nome: base.nome || incoming.nome,
    descricao: base.descricao || incoming.descricao,
    atualizadoEm: new Date().toISOString(),
    requerimentos: Array.from(reqMap.values()),
    casosTeste: Array.from(ctMap.values()),
  } as Project;

  return { merged, report };
}

function parseJSON(text: string): { project: Project; report: ImportReport }{
  try {
    const project = JSON.parse(text) as Project;
    const report: ImportReport = {
      created: project.requerimentos.length + project.casosTeste.length,
      updated: 0,
      skipped: 0,
      notes: ['Import JSON'],
    };
    return { project, report };
  } catch (e) {
    throw new Error('JSON inválido');
  }
}

function parseXLSX(buf: ArrayBuffer): { project: Project; report: ImportReport }{
  const wb = XLSX.read(buf, { type: 'array' });
  const reqSheet = wb.Sheets['Requerimentos'];
  const casosSheet = wb.Sheets['Casos'] || wb.Sheets['Casos de Teste'];

  const now = new Date().toISOString();
  const reqs: Requirement[] = reqSheet ? XLSX.utils.sheet_to_json<any>(reqSheet).map((r) => ({
    id: String(r['ID'] ?? r['Id'] ?? r['id']).trim(),
    titulo: String(r['Título'] ?? r['Titulo'] ?? r['title'] ?? '').trim(),
    type: (r['Tipo'] ?? 'Story') as any,
    status: (r['Status'] ?? 'Draft') as any,
    link: String(r['Link'] ?? '').trim(),
    descricao: String(r['Descrição'] ?? r['Descricao'] ?? '').trim(),
    criadoEm: now,
    atualizadoEm: now,
  })) : [];

  const casos: TestCase[] = casosSheet ? XLSX.utils.sheet_to_json<any>(casosSheet).map((c, idx) => ({
    id: String(c['ID'] ?? c['Id'] ?? c['id'] ?? `CT-${idx+1}`).trim(),
    suite: String(c['Suite'] ?? '').trim(),
    descricao: String(c['Descrição'] ?? c['Descricao'] ?? c['description'] ?? '').trim(),
    expected: String(c['Esperado'] ?? c['Expected'] ?? '').trim(),
    actual: String(c['Real'] ?? c['Actual'] ?? c['Actual Result'] ?? '').trim(),
    statusExecucao: (c['Status'] ?? 'Not Executed') as any,
    executed: String(c['Executado'] ?? c['Executed'] ?? 'Não').toLowerCase().startsWith('s') || false,
    blockedReason: String(c['Impedido'] ?? c['Blocked Reason'] ?? '').trim(),
    requirementId: String(c['Requerimento'] ?? c['Requirement'] ?? '').trim(),
    modoEscrita: (c['Modo'] ?? 'Gherkin') as any,
    steps: [],
    aptAutomacao: String(c['Apto'] ?? 'Não').toLowerCase().startsWith('s') || false,
    parametrizavel: false,
    exemplos: [],
    tags: String(c['Tags'] ?? '').split(',').map((s: string) => s.trim()).filter(Boolean),
    criadoEm: now,
    atualizadoEm: now,
  })) : [];

  const project: Project = {
    id: `import-${Date.now()}`,
    nome: 'Importado',
    descricao: 'Projeto importado',
    criadoEm: now,
    atualizadoEm: now,
    requerimentos: reqs,
    casosTeste: casos,
  };

  const report: ImportReport = {
    created: reqs.length + casos.length,
    updated: 0,
    skipped: 0,
    notes: ['Import XLSX'],
  };

  return { project, report };
}

function parseCSV(text: string): { project: Project; report: ImportReport }{
  // Parse CSV via SheetJS; support either a single CSV of Requerimentos or Casos, or a CSV saved from XLSX with multiple sheets (rare)
  const wb = XLSX.read(text, { type: 'string' });
  const now = new Date().toISOString();

  let reqs: Requirement[] = [];
  let casos: TestCase[] = [];

  if (wb.SheetNames.length > 1) {
    const reqSheet = wb.Sheets['Requerimentos'] || wb.Sheets[wb.SheetNames[0]];
    const casosSheet = wb.Sheets['Casos'] || wb.Sheets[wb.SheetNames[1]];
    reqs = reqSheet ? XLSX.utils.sheet_to_json<any>(reqSheet).map((r) => ({
      id: String(r['ID'] ?? r['Id'] ?? r['id'] ?? '').trim(),
      titulo: String(r['Título'] ?? r['Titulo'] ?? r['title'] ?? '').trim(),
      type: (r['Tipo'] ?? 'Story') as any,
      status: (r['Status'] ?? 'Draft') as any,
      link: String(r['Link'] ?? '').trim(),
      descricao: String(r['Descrição'] ?? r['Descricao'] ?? '').trim(),
      criadoEm: now,
      atualizadoEm: now,
    })) : [];
    casos = casosSheet ? XLSX.utils.sheet_to_json<any>(casosSheet).map((c, idx) => ({
      id: String(c['ID'] ?? c['Id'] ?? c['id'] ?? `CT-${idx+1}`).trim(),
      suite: String(c['Suite'] ?? '').trim(),
      descricao: String(c['Descrição'] ?? c['Descricao'] ?? c['description'] ?? '').trim(),
      expected: String(c['Esperado'] ?? c['Expected'] ?? '').trim(),
      actual: String(c['Real'] ?? c['Actual'] ?? c['Actual Result'] ?? '').trim(),
      statusExecucao: (c['Status'] ?? 'Not Executed') as any,
      executed: String(c['Executado'] ?? c['Executed'] ?? 'Não').toLowerCase().startsWith('s') || false,
      blockedReason: String(c['Impedido'] ?? c['Blocked Reason'] ?? '').trim(),
      requirementId: String(c['Requerimento'] ?? c['Requirement'] ?? '').trim(),
      modoEscrita: (c['Modo'] ?? 'Gherkin') as any,
      steps: [],
      aptAutomacao: String(c['Apto'] ?? 'Não').toLowerCase().startsWith('s') || false,
      parametrizavel: false,
      exemplos: [],
      tags: String(c['Tags'] ?? '').split(',').map((s: string) => s.trim()).filter(Boolean),
      criadoEm: now,
      atualizadoEm: now,
    })) : [];
  } else {
    // Single CSV; detect by headers
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const headerRows: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    const headers: string[] = (headerRows[0] || []).map((h: any) => String(h));
    const lower = headers.map(h => h.toLowerCase());
    const looksCasos = lower.some(h => h.includes('descr') || h.includes('esperado') || h.includes('suite'));
    if (looksCasos) {
      const rows = XLSX.utils.sheet_to_json<any>(sheet);
      casos = rows.map((c, idx) => ({
        id: String(c['ID'] ?? c['Id'] ?? c['id'] ?? `CT-${idx+1}`).trim(),
        suite: String(c['Suite'] ?? '').trim(),
        descricao: String(c['Descrição'] ?? c['Descricao'] ?? c['description'] ?? '').trim(),
        expected: String(c['Esperado'] ?? c['Expected'] ?? '').trim(),
        actual: String(c['Real'] ?? c['Actual'] ?? c['Actual Result'] ?? '').trim(),
        statusExecucao: (c['Status'] ?? 'Not Executed') as any,
        executed: String(c['Executado'] ?? c['Executed'] ?? 'Não').toLowerCase().startsWith('s') || false,
        blockedReason: String(c['Impedido'] ?? c['Blocked Reason'] ?? '').trim(),
        requirementId: String(c['Requerimento'] ?? c['Requirement'] ?? '').trim(),
        modoEscrita: (c['Modo'] ?? 'Gherkin') as any,
        steps: [],
        aptAutomacao: String(c['Apto'] ?? 'Não').toLowerCase().startsWith('s') || false,
        parametrizavel: false,
        exemplos: [],
        tags: String(c['Tags'] ?? '').split(',').map((s: string) => s.trim()).filter(Boolean),
        criadoEm: now,
        atualizadoEm: now,
      }));
    } else {
      const rows = XLSX.utils.sheet_to_json<any>(sheet);
      reqs = rows.map((r) => ({
        id: String(r['ID'] ?? r['Id'] ?? r['id'] ?? '').trim(),
        titulo: String(r['Título'] ?? r['Titulo'] ?? r['title'] ?? '').trim(),
        type: (r['Tipo'] ?? 'Story') as any,
        status: (r['Status'] ?? 'Draft') as any,
        link: String(r['Link'] ?? '').trim(),
        descricao: String(r['Descrição'] ?? r['Descricao'] ?? '').trim(),
        criadoEm: now,
        atualizadoEm: now,
      }));
    }
  }

  const project: Project = {
    id: `import-csv-${Date.now()}`,
    nome: 'Importado CSV',
    descricao: 'Projeto importado de CSV',
    criadoEm: now,
    atualizadoEm: now,
    requerimentos: reqs,
    casosTeste: casos,
  };

  const report: ImportReport = { created: reqs.length + casos.length, updated: 0, skipped: 0, notes: ['Import CSV'] };
  return { project, report };
}

function parseXML(text: string): { project: Project; report: ImportReport }{
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'application/xml');
  const projectEl = doc.querySelector('project');
  if (!projectEl) throw new Error('XML inválido: <project> ausente');
  const now = new Date().toISOString();
  const nome = projectEl.getAttribute('name') || 'Importado XML';

  const reqs: Requirement[] = [];
  projectEl.querySelectorAll('requirement').forEach((r) => {
    reqs.push({
      id: r.getAttribute('id') || '',
      titulo: r.getAttribute('title') || '',
      type: (r.getAttribute('type') || 'Story') as any,
      status: (r.getAttribute('status') || 'Draft') as any,
      link: r.getAttribute('link') || '',
      descricao: '',
      criadoEm: now,
      atualizadoEm: now,
    });
  });

  const casos: TestCase[] = [];
  projectEl.querySelectorAll('requirement > testcase, orphan-testcases > testcase').forEach((c, idx) => {
    casos.push({
      id: c.getAttribute('id') || `CT-${idx+1}`,
      suite: c.getAttribute('suite') || '',
      descricao: c.querySelector('description')?.textContent || '',
      expected: c.querySelector('expected')?.textContent || '',
      actual: c.querySelector('actual')?.textContent || '',
      statusExecucao: (c.getAttribute('status') || 'Not Executed') as any,
      executed: false,
      blockedReason: '',
      requirementId: (c.parentElement?.tagName === 'requirement') ? (c.parentElement.getAttribute('id') || '') : '',
      modoEscrita: (c.getAttribute('mode') || 'Gherkin') as any,
      steps: [],
      aptAutomacao: (c.getAttribute('aptAutomation') || 'false') === 'true',
      parametrizavel: false,
      exemplos: [],
      tags: [],
      criadoEm: now,
      atualizadoEm: now,
    });
  });

  const project: Project = {
    id: `import-xml-${Date.now()}`,
    nome,
    descricao: 'Importado de XML',
    criadoEm: now,
    atualizadoEm: now,
    requerimentos: reqs,
    casosTeste: casos,
  };

  const report: ImportReport = { created: reqs.length + casos.length, updated: 0, skipped: 0, notes: ['Import XML'] };
  return { project, report };
}

function parseFeature(text: string): { project: Project; report: ImportReport }{
  // Minimal: cria um único caso de teste com base no Feature/Scenario
  const now = new Date().toISOString();
  const featureMatch = text.match(/^\s*Feature:\s*(.*)$/mi);
  const scenarioMatch = text.match(/^\s*Scenario:[^\n]*$/gmi) || text.match(/^\s*Scenario Outline:[^\n]*$/gmi);
  const steps = (text.match(/^\s*(Given|When|Then|And|Dado|Quando|Então|E)\s+.*$/gmi) || []).map((s) => ({ text: s.trim(), verify: /Then|Então/i.test(s) }));

  const tc: TestCase = {
    id: `CT-${Date.now()}`,
    suite: featureMatch?.[1]?.trim() || 'Feature',
    descricao: scenarioMatch?.[0]?.replace(/Scenario( Outline)?:/i, '').trim() || 'Importado de .feature',
    expected: '',
    actual: '',
    statusExecucao: 'Not Executed',
    executed: false,
    blockedReason: '',
    requirementId: '',
    modoEscrita: 'StepByStep',
    steps: steps,
    aptAutomacao: true,
    parametrizavel: false,
    exemplos: [],
    tags: [],
    criadoEm: now,
    atualizadoEm: now,
  };

  const project: Project = {
    id: `import-feature-${Date.now()}`,
    nome: featureMatch?.[1]?.trim() || 'Importado .feature',
    descricao: 'Importado de arquivo .feature',
    criadoEm: now,
    atualizadoEm: now,
    requerimentos: [],
    casosTeste: [tc],
  };

  const report: ImportReport = { created: 1, updated: 0, skipped: 0, notes: ['Import Feature (básico)'] };
  return { project, report };
}
