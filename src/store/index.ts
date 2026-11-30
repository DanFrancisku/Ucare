import { createLocalRepository } from './localRepository';
import type { CareRepository } from './repository';

/** Swap this for the Supabase repository when the backend is ready. */
export const repository: CareRepository = createLocalRepository();

export type { CareRepository } from './repository';
