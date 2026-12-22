import type { DatasetContent, DatasetId, DatasetMeta } from '../../types/curriculum';
import { ECOMMERCE_DATASET } from './ecommerce';
import { HOSPITAL_DATASET } from './hospital';
import { STREAMING_DATASET } from './streaming';

export const DEFAULT_DATASET_ID: DatasetId = 'ecommerce';

export const DATASET_CONTENTS: DatasetContent[] = [
  ECOMMERCE_DATASET,
  STREAMING_DATASET,
  HOSPITAL_DATASET,
];

export const DATASET_MAP: Record<DatasetId, DatasetContent> = {
  ecommerce: ECOMMERCE_DATASET,
  streaming: STREAMING_DATASET,
  hospital: HOSPITAL_DATASET,
};

export const DATASET_IDS: DatasetId[] = DATASET_CONTENTS.map((d) => d.meta.id);

export const DATASETS: DatasetMeta[] = DATASET_CONTENTS.map((d) => d.meta);

export function isValidDatasetId(id: string | undefined | null): id is DatasetId {
  return Boolean(id && id in DATASET_MAP);
}

export function getDatasetContent(id: DatasetId): DatasetContent {
  return DATASET_MAP[id] ?? ECOMMERCE_DATASET;
}

export function getDatasetById(id: DatasetId): DatasetMeta {
  return getDatasetContent(id).meta;
}
