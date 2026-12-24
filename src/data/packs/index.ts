import type { Pack } from '../../types/game';
import pack01Intro from './pack_01_intro.json';

export const PACKS: Pack[] = [pack01Intro as Pack];

export function getPackById(id: string): Pack | undefined {
  return PACKS.find((pack) => pack.id === id);
}
