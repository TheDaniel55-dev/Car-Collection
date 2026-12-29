// "This is wrong in the database": a correction kept on this phone, on top of the downloaded data.
import { esc } from '../shared/text.js';
import { t } from './i18n.js';
import { S } from './store.js';
import { cat, saveFix } from './catalogue.js';
import { refreshCars } from './refresh.js';
import { openSheet, closeSheet, toast, $ } from './ui.js';
import { acts, hooks } from './registry.js';
import { field, typeOptions } from './common.js';
import { showBox, showCar } from './codes.js';

const TEXT = [['col', 'f.colourName'], ['ser', 'f.series'], ['num', 'f.num'], ['toy', 'f.toy'], ['base', 'f.base'], ['tp', 'cmp.deco'], ['wh', 'cmp.wheels']];

const fields = () => TEXT.filter(([k]) => (k !== 'toy' || showBox()) && (k !== 'base' || showCar()));

acts['fix-open'] = (el) => {
  const v = cat.byId.get(el.dataset.id); if (!v) return;
  openSheet(`<h2>${esc(t('fix.title'))}</h2><p><b>${esc(v.name)}</b></p><p class="mu">${esc(t('fix.help'))}</p>
  <div class="stack">${fields().map(([k, l]) => field('fx-' + k, t(l), v[k], 'autocomplete="off"')).join('')}${field('fx-y', t('f.year'), v.y || '', 'inputmode="numeric"')}
  <label class="field"><span>${esc(t('type'))}</span><select id="fx-ty">${typeOptions(v.ty || 'm')}</select></label></div>
  <div class="row wrap"><button type="button" class="btn primary" data-act="fix-save" data-id="${esc(v.id)}">${esc(t('save'))}</button>${v.was ? `<button type="button" class="btn s" data-act="fix-reset" data-id="${esc(v.id)}">${esc(t('fix.reset'))}</button>` : ''}</div>`);
};

async function store(id, set) {
  const v = cat.byId.get(id); if (!v) return;
  await saveFix(v, set);
  await refreshCars({ news: false }); // his own cars of this version follow the correction
  if (S.chk.vid === id) Object.assign(S.chk, { cf: v.cf || S.chk.cf, ser: v.ser });
  closeSheet(); hooks.refresh(); toast(t('saved'));
}
acts['fix-save'] = (el) => {
  const v = cat.byId.get(el.dataset.id);
  const set = Object.fromEntries(TEXT.map(([k]) => [k, $('#fx-' + k)?.value.trim() ?? v[k]])); // a field not shown keeps its value
  const y = Number($('#fx-y').value) || 0;
  return store(el.dataset.id, { ...set, y, ty: $('#fx-ty').value });
};
acts['fix-reset'] = (el) => store(el.dataset.id, {});
