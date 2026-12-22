export type Difficulty = 'basico' | 'intermedio' | 'avanzado';

export type DatasetId = 'ecommerce' | 'streaming' | 'hospital';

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

export interface RelationshipMeta {
  from: string;
  to: string;
  label: string;
}

export interface TheoryExample {
  label: string;
  description: string;
  sql: string;
}

export interface TheoryKeyPoint {
  label: string;
  detail: string;
}

export interface TheoryConceptSection {
  title: string;
  paragraphs: string[];
  syntaxNote?: string;
  keyPoints?: TheoryKeyPoint[];
  commonMistakes?: string[];
  tip?: string;
}

export interface TheorySection extends TheoryConceptSection {
  examples: TheoryExample[];
  examplesSourceDataset?: string;
}

export interface RequiredPattern {
  pattern: string;
  label: string;
}

export interface Exercise {
  id: string;
  datasetId: DatasetId;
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

export interface ModuleDefinition {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  difficulty: Difficulty;
  summary: string;
  theory: TheoryConceptSection[];
}

export interface DatasetMeta {
  id: DatasetId;
  name: string;
  shortName: string;
  description: string;
  badge: string;
  defaultTable: string;
  schemaMeta: TableMeta[];
  codeMirrorSchema: Record<string, string[]>;
  allowedTableNames: Set<string>;
  relationships: RelationshipMeta[];
  buildSeedSql: () => string;
}

export interface DatasetContent {
  meta: DatasetMeta;
  theoryExamples: Record<string, TheoryExample[][]>;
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
  activeDatasetId: DatasetId;
  theme: 'dark' | 'light';
}
