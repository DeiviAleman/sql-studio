import { ECOMMERCE_META } from './datasets/ecommerce';

export const DATABASE_SCHEMA_META = ECOMMERCE_META.schemaMeta;
export const CODEMIRROR_SCHEMA = ECOMMERCE_META.codeMirrorSchema;
export const ALLOWED_TABLE_NAMES = ECOMMERCE_META.allowedTableNames;
export const SEED_SQL = ECOMMERCE_META.buildSeedSql();
