// Core types for QAtlas Dashboard

export type Locale = 'pt' | 'en' | 'es';

export type Theme = 'light' | 'dark';

export interface Project {
  id: string;
  nome: string;
  descricao: string;
  criadoEm: string;
  atualizadoEm: string;
  requerimentos: Requirement[];
  casosTeste: TestCase[];
}

export type RequirementType = 'Epic' | 'Story' | 'Task' | 'Bug' | 'Outro';
export type RequirementStatus = 'Draft' | 'In Progress' | 'In Review' | 'Approved';

export interface Requirement {
  id: string;
  titulo: string;
  type: RequirementType;
  status: RequirementStatus;
  link: string;
  descricao: string;
  criadoEm: string;
  atualizadoEm: string;
}

export type TestExecutionStatus = 'Not Executed' | 'Passed' | 'Failed' | 'Blocked';
export type TestMode = 'Gherkin' | 'StepByStep';

export interface GherkinStep {
  type: 'Background' | 'Given' | 'When' | 'Then' | 'And';
  text: string;
}

export interface SbsStep {
  text: string;
  verify: boolean;
}

export type TestStep = GherkinStep | SbsStep;

export interface TestCase {
  id: string;
  suite: string;
  descricao: string;
  expected: string;
  actual: string;
  statusExecucao: TestExecutionStatus;
  executed: boolean;
  blockedReason: string;
  requirementId: string;
  modoEscrita: TestMode;
  steps: TestStep[];
  aptAutomacao: boolean;
  parametrizavel: boolean;
  exemplos: Record<string, string>[];
  tags: string[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface Metrics {
  total: number;
  executed: number;
  passed: number;
  failed: number;
  blocked: number;
}

export interface UIPreferences {
  lang: Locale;
  theme: Theme;
}

export interface ImportReport {
  created: number;
  updated: number;
  skipped: number;
  notes: string[];
}

export interface ExportOptions {
  bgSuite: boolean;
  scenarioMode: 'auto' | 'scenario' | 'outline';
  extraTags: string;
}

export interface FeatureFile {
  id: string;
  fileName: string;
  content: string;
}
