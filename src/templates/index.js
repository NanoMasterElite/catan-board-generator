// ============================================================
// REGISTRO UNIFICADO DE PLANTILLAS OFICIALES
// ============================================================
import { BASE_TEMPLATES } from './base.js';
import { SEAFARERS_TEMPLATES } from './seafarers.js';
import { TB_TEMPLATES } from './traders_barbarians.js';
import { EP_TEMPLATES } from './explorers_pirates.js';
import { SEAFARERS_TB_TEMPLATES } from './seafarers_tb.js';
import { normalizeTemplate } from './normalize.js';

export const BOARD_TEMPLATES = {
  ...BASE_TEMPLATES,
  ...SEAFARERS_TEMPLATES,
  ...TB_TEMPLATES,
  ...EP_TEMPLATES,
  ...SEAFARERS_TB_TEMPLATES
};

Object.keys(BOARD_TEMPLATES).forEach(id => {
  const original = BOARD_TEMPLATES[id];
  if (!original.regionGroups2) return;
  const clone = JSON.parse(JSON.stringify(original));
  normalizeTemplate(clone);
  BOARD_TEMPLATES[id] = clone;
});
