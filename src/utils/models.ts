import type {
  Project,
  Requirement,
  TestCase,
  Metrics,
  TestMode,
  GherkinStep,
  SbsStep,
} from '../types';

export function nowISO(): string {
  return new Date().toISOString();
}

export function generateId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createProject(nome: string, descricao = ''): Project {
  const ts = nowISO();
  return {
    id: generateId('proj'),
    nome,
    descricao,
    criadoEm: ts,
    atualizadoEm: ts,
    requerimentos: [],
    casosTeste: [],
  };
}

export function createRequirement(
  titulo: string,
  type: Requirement['type'],
  status: Requirement['status'] = 'Draft',
  link = '',
  descricao = ''
): Requirement {
  const ts = nowISO();
  return {
    id: generateId('rq'),
    titulo,
    type,
    status,
    link,
    descricao,
    criadoEm: ts,
    atualizadoEm: ts,
  };
}

export function nextCtId(cts: TestCase[]): string {
  const n = cts.length + 1;
  return `CT${String(n).padStart(3, '0')}`;
}

export function createTestCase(
  cts: TestCase[],
  suite: string,
  descricao = '',
  expected = '',
  requirementId = '',
  modoEscrita: TestMode = 'Gherkin',
  aptAutomacao = true,
  tags: string[] = []
): TestCase {
  const ts = nowISO();
  return {
    id: nextCtId(cts),
    suite,
    descricao,
    expected,
    actual: '',
    statusExecucao: 'Not Executed',
    executed: false,
    blockedReason: '',
    requirementId,
    modoEscrita,
    steps: [],
    aptAutomacao,
    parametrizavel: false,
    exemplos: [],
    tags,
    criadoEm: ts,
    atualizadoEm: ts,
  };
}

export function metricsFromCTs(cts: TestCase[]): Metrics {
  if (!cts || !Array.isArray(cts)) {
    return { total: 0, executed: 0, passed: 0, failed: 0, blocked: 0 };
  }
  const m: Metrics = { total: cts.length, executed: 0, passed: 0, failed: 0, blocked: 0 };
  for (const c of cts) {
    if (c.executed) m.executed++;
    if (c.statusExecucao === 'Passed') m.passed++;
    if (c.statusExecucao === 'Failed') m.failed++;
    if (c.statusExecucao === 'Blocked') m.blocked++;
  }
  return m;
}

export function renumberCts(cts: TestCase[]): TestCase[] {
  return cts
    .slice()
    .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))
    .map((ct, idx) => ({ ...ct, id: `CT${String(idx + 1).padStart(3, '0')}` }));
}

export function updateProjectTimestamp(project: Project): void {
  project.atualizadoEm = nowISO();
}

export function isValidHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function slugify(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function isGherkinStep(step: GherkinStep | SbsStep): step is GherkinStep {
  return 'type' in step;
}

export function convertSbsToGherkin(steps: SbsStep[]): GherkinStep[] {
  const out: GherkinStep[] = [];
  let whenPlaced = false;
  for (const s of steps) {
    const text = s.text || '';
    const low = text.toLowerCase();
    const isContext = /abrir|open|naveg|pré|precond|pre-cond/i.test(low);
    if (s.verify) {
      out.push({ type: whenPlaced ? 'And' : 'Then', text });
      whenPlaced = true;
    } else if (!whenPlaced && !isContext) {
      out.push({ type: 'When', text });
      whenPlaced = true;
    } else if (isContext) {
      out.push({ type: 'Given', text });
    } else {
      out.push({ type: 'And', text });
    }
  }
  return out;
}

export function convertGherkinToSbs(steps: GherkinStep[]): SbsStep[] {
  return steps.map((s) => ({
    text: s.text || '',
    verify: s.type === 'Then',
  }));
}

export function validateGherkin(steps: GherkinStep[]): string {
  let hasWhen = false;
  let hasThen = false;
  let seenWhen = false;

  for (const s of steps) {
    if (s.type === 'Then' && !seenWhen) return 'Then não pode aparecer antes de When';
    if (s.type === 'When') {
      hasWhen = true;
      seenWhen = true;
    }
    if (s.type === 'Then') hasThen = true;
  }

  if (!hasWhen || !hasThen) return 'Gherkin precisa de ao menos um When e um Then';

  let backgroundEnded = false;
  for (const s of steps) {
    if (s.type === 'Background' && backgroundEnded) {
      return 'Background deve vir antes dos demais passos';
    }
    if (s.type !== 'Background') backgroundEnded = true;
  }

  return '';
}
