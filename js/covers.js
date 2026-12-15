/* Capas: mesma identidade visual, uma ilustração de linha por assunto */
const ICONES = {
  prog: '<path d="M35 30 12 50l23 20M65 30l23 20-23 20"/><path class="w" d="M57 22 43 78"/>',
  python: '<rect x="18" y="12" width="46" height="46" rx="14"/><rect class="w" x="36" y="42" width="46" height="46" rx="14"/><circle cx="32" cy="28" r="3"/><circle class="w" cx="68" cy="72" r="3"/>',
  web: '<rect x="10" y="18" width="80" height="64" rx="6"/><path d="M10 34h80"/><circle cx="20" cy="26" r="1.5"/><circle cx="27" cy="26" r="1.5"/><path class="w" d="M24 48h30M24 58h42M24 68h22"/>',
  db: '<ellipse cx="50" cy="24" rx="30" ry="11"/><path d="M20 24v50c0 6 13 11 30 11s30-5 30-11V24"/><path class="w" d="M20 49c0 6 13 11 30 11s30-5 30-11"/>',
  linux: '<rect x="10" y="18" width="80" height="64" rx="6"/><path class="w" d="m26 40 14 10-14 10"/><path d="M48 62h26"/>',
  seg: '<path d="M50 10 18 22v26c0 20 14 34 32 42 18-8 32-22 32-42V22z"/><path class="w" d="m36 50 10 10 18-20"/>',
  cpu: '<rect x="26" y="26" width="48" height="48" rx="6"/><rect class="w" x="40" y="40" width="20" height="20" rx="2"/><path d="M38 12v14M50 12v14M62 12v14M38 74v14M50 74v14M62 74v14M12 38h14M12 50h14M12 62h14M74 38h14M74 50h14M74 62h14"/>',
  pc: '<rect x="24" y="10" width="52" height="80" rx="6"/><circle class="w" cx="50" cy="38" r="14"/><path class="w" d="M50 38v-8M50 38l7 4M50 38l-7 4"/><path d="M36 70h28M36 78h14"/>',
  rede: '<circle cx="50" cy="22" r="8"/><circle cx="20" cy="74" r="8"/><circle cx="80" cy="74" r="8"/><path class="w" d="M45 29 25 67M55 29l20 38M28 74h44"/>',
  perif: '<rect x="8" y="36" width="60" height="38" rx="5"/><path class="w" d="M18 48h4M30 48h4M42 48h4M54 48h4M18 60h40"/><rect x="74" y="24" width="18" height="30" rx="9"/><path d="M83 24v12"/>',
  eletro: '<rect x="12" y="22" width="76" height="56" rx="8" stroke-dasharray="3 5"/><path class="w" d="M6 50h20l6-18 10 36 10-36 10 36 6-18h26"/><circle cx="6" cy="50" r="3"/><circle cx="94" cy="50" r="3"/>',
  diag: '<rect x="14" y="14" width="46" height="46" rx="6"/><path d="M26 8v6M37 8v6M48 8v6M26 60v6M37 60v6M48 60v6M8 26h6M8 37h6M8 48h6M60 26h6M60 37h6M60 48h6"/><circle class="w" cx="62" cy="62" r="18"/><path class="w" d="m75 75 15 15"/>'
};

function capa(p) {
  const gx = (PRODUTOS.indexOf(p) * 37 % 100) + '%';
  return `<div class="capa" style="--gx:${gx}"><span class="c-cat">${p.categoria}</span><i class="c-mark">TB</i><svg viewBox="0 0 100 100" aria-hidden="true">${ICONES[p.icone]}</svg><strong class="c-tit">${p.curto}</strong></div>`;
}
