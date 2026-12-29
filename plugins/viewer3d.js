// 外掛：3D 模型
// 商品分頁的「3D」欄有填，文章上方就會出現「看 3D」按鈕，點了才載入模型。
//   填 Y            → 用 models/<商品 id>.js
//   填檔名          → 用 models/<檔名>.js；要放兩個以上就用逗號隔開
const TXT = {
  zh:  { legal: '3D 模型為個人學習與心得分享製作，非官方模型。商標與包裝設計屬原公司所有。', btn: '看 3D', close: '關閉 3D', loading: '模型載入中…', fail: '這個模型載入失敗，請關掉再開一次。', stage: '可以拖曳旋轉的 3D 商品', views: ['正面', '側面', '背面', '斜角'] },
  en:  { legal: 'Unofficial 3D model, made for personal study and reviews. Trademarks and packaging designs belong to their owners.', btn: 'View in 3D', close: 'Close 3D', loading: 'Loading model…', fail: 'This model could not be loaded. Close it and try again.', stage: '3D product, drag to rotate', views: ['Front', 'Side', 'Back', 'Angle'], sl: ['Play', 'Reverse', 'Progress'] },
  han: { legal: '3D 模型是為著個人學習佮分享心得做的，毋是官方模型。商標佮包裝設計攏屬原公司所有。', btn: '看 3D', close: '關起來', loading: '咧載入…', fail: '載入失敗，請關起來閣開一擺。', stage: '3D 商品，會使搝咧踅', views: ['正面', '邊仔', '後壁', '斜角'] },
  poj: { legal: '3D bô͘-hêng sī ūi-tio̍h kò-jîn ha̍k-si̍p kap hun-hióng sim-tek chò--ê, m̄-sī koaⁿ-hong bô͘-hêng. Siong-phiau kap pau-chong siat-kè lóng sio̍k goân kong-si só͘-iú.', btn: 'Khòaⁿ 3D', close: 'Koaiⁿ--khí-lâi', loading: 'Teh chài-ji̍p…', fail: 'Chài-ji̍p sit-pāi, chhiáⁿ koaiⁿ--khí-lâi koh khui chi̍t pái.', stage: '3D siong-phín', views: ['Chiàⁿ-bīn', 'Piⁿ-á', 'Āu-piah', 'Chhoa̍h-kak'], sl: ['Phah-khui', 'Siu--khí-lâi', 'Thêng-tō͘'] },
  hl:  { legal: '3D 模型是為tio̍h個人學習kap分享心得做--ê，m̄是官方模型。商標kap包裝設計攏屬原公司所有。', btn: '看 3D', close: '關起來', loading: 'Teh載入…', fail: '載入失敗，請關起來koh開一pái。', stage: '3D 商品', views: ['正面', '邊仔', '後壁', '斜角'] }
};
const CSS = `
.v3d-btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:10px;padding:0 16px 0 12px;border:1px solid var(--ink);background:var(--card);color:var(--ink);font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.v3d-btn:hover{background:var(--panel)}.v3d-btn svg{width:22px;height:22px;flex:none}
dialog.v3d{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:var(--panel);overflow:hidden}
dialog.v3d iframe{display:block;border:0;width:100%;height:100%}
.v3d-x{position:absolute;z-index:1;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));width:48px;height:48px;padding:0;border:0;background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer}
.v3d-x svg{width:24px;height:24px}
.v3d-btn:focus-visible,.v3d-x:focus-visible{outline:2px solid var(--ink);outline-offset:2px}`;
const CUBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export default function (LU) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  let dlg = null;

  function modelsOf(item) {
    const v = LU.col(item, '3D');
    if (!v || /^(n|no|否)$/i.test(v)) return [];
    return v.split(/[,，、\s]+/).filter(Boolean)
      .map(x => /^(y|yes|是|v|✓)$/i.test(x) ? item.id : x.replace(/\.js$/, ''))
      .filter(x => /^[\w.-]+$/.test(x));
  }

  function shut() { if (dlg) { const d = dlg; dlg = null; d.close(); d.remove(); delete window.LU3D; d.from?.focus?.({ preventScroll: true }); } }

  function open(item, models, from) {
    const ui = TXT[LU.lang] || TXT.zh;
    window.LU3D = { ui, models, lang: LU.lang, htmlLang: document.documentElement.lang, title: LU.tx(item.name) };
    dlg = document.createElement('dialog'); dlg.className = 'v3d'; dlg.from = from; dlg.setAttribute('aria-label', ui.btn);
    dlg.innerHTML = `<button type="button" class="v3d-x" aria-label="${ui.close}">${CROSS}</button><iframe src="plugins/viewer3d.html" title="${ui.stage}"></iframe>`;
    document.body.append(dlg); dlg.showModal();
    history.pushState({ v3d: 1 }, '');                       // 手機按「上一頁」就是關掉 3D
    dlg.querySelector('button').onclick = () => history.back();
    dlg.addEventListener('cancel', e => { e.preventDefault(); history.back(); });
  }
  addEventListener('popstate', shut);

  LU.on('review', ({ item, root }) => {
    const models = modelsOf(item), box = root.querySelector('.head > div:not(.art)');
    if (!models.length || !box || box.querySelector('.v3d-btn')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'v3d-btn'; b.innerHTML = CUBE + '<span></span>';
    b.lastChild.textContent = (TXT[LU.lang] || TXT.zh).btn;
    b.onclick = () => open(item, models, b);
    box.append(b);
  });
}
