export type Difficulty = 'basico' | 'intermedio' | 'avanzado';

export interface ColumnMeta {
  name: string;
  type: string;
  pk?: boolean;
  fk?: string;
  nullable?: boolean;
}

export interface TableMeta {
  name: string;
  description: string;
  columns: ColumnMeta[];
}

export interface TheoryExample {
  label: string;
  description: string;
  sql: string;
}

export interface TheorySection {
  title: string;
  paragraphs: string[];
  syntaxNote?: string;
  examples: TheoryExample[];
}

export interface RequiredPattern {
  pattern: string;
  label: string;
}

export interface Exercise {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  difficulty: Difficulty;
  kind: 'select' | 'dml';
  prompt: string;
  expectedNote: string;
  relevantTables: string[];
  starterSql: string;
  solutionSql: string;
  verifyQuery?: string;
  orderMatters?: boolean;
  checkColumnNames?: boolean;
  requiredPatterns?: RequiredPattern[];
  hints: string[];
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  difficulty: Difficulty;
  summary: string;
  theory: TheorySection[];
  exercises: Exercise[];
}

export type SqlCell = string | number | null | Uint8Array;

export interface QueryResult {
  columns: string[];
  rows: SqlCell[][];
  executionMs: number;
  rowsModified?: number;
}

export interface ValidationResult {
  passed: boolean;
  message: string;
  userResult?: QueryResult;
  expectedResult?: QueryResult;
  error?: string;
}

export interface ProgressState {
  completedIds: string[];
  drafts: Record<string, string>;
  currentExerciseId: string;
  theme: 'dark' | 'light';
}
