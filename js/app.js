/* PrezziPazzi.store — catalogo, carrello lato client e checkout (ordine via modulo + PayPal).
   Nessun dato di pagamento viene raccolto o salvato su questo sito. */

const CONFIG = {
  /* DA IMPOSTARE ALLA MESSA ONLINE: link di pagamento PayPal personale di Gianluca
     (es. pagina PayPal.Me o link pagamento PayPal). Se vuoto, il pulsante PayPal
     mostra le istruzioni per completare il pagamento dopo l'invio dell'ordine. */
  PAYPAL_PAYMENT_URL: "",
  /* STRIPE — predisposto ma NON attivo: i pagamenti con carta via Stripe
     saranno abilitati a gennaio 2027, quando l'account Stripe sarà pronto.
     Punto di attivazione: funzione pagaConStripe() in fondo a questo file. */
  STRIPE_ENABLED: false,
  STRIPE_PAYMENT_URL: ""
};

/* ---------------- Catalogo ----------------
   periodo: "sempre" (prezzo unico per sempre) | "mese" | "anno" | "singolo" */
const SERVIZI = [
  { id:"sito-vetrina", nome:"Sito web vetrina", prezzo:99, periodo:"sempre",
    desc:"Il tuo sito vetrina professionale, online e tuo: pagine chiare, contatti facili e 3 email professionali incluse.",
    nota:"Prezzo unico, per sempre. Include 3 email professionali." },
  { id:"ecommerce", nome:"E-commerce completo", prezzo:299, periodo:"sempre",
    desc:"Il tuo negozio online completo: catalogo prodotti, carrello, ordini e pagamenti. Come questo sito, ma con i tuoi prodotti.",
    nota:"Prezzo unico, per sempre." },
  { id:"gestione-social", nome:"Gestione social", prezzo:99, periodo:"mese",
    desc:"Gestione delle tue pagine social: contenuti, pubblicazioni e risposte, con un piano chiaro mese per mese.",
    nota:"Canone mensile, IVA inclusa." },
  { id:"pacchetto-completo", nome:"Pacchetto completo", prezzo:150, periodo:"mese",
    desc:"Sito e social insieme: presenza online completa gestita da noi, un unico referente e un unico canone.",
    nota:"Canone mensile, IVA inclusa." },
  { id:"gestione-pagine-gruppi", nome:"Gestione Pagine e Gruppi Social", prezzo:150, periodo:"mese",
    desc:"Gestione completa di pagine e gruppi Facebook: contenuti, moderazione, crescita e monetizzazione.",
    nota:"150 €/mese fino a 10.000 iscritti · 250 €/mese fino a 30.000 iscritti · oltre 30.000: preventivo gratuito." },
  { id:"app-vetrina", nome:"App Vetrina", prezzo:249, periodo:"singolo",
    desc:"La tua app vetrina per far conoscere attività, servizi e offerte, sempre a portata di mano dei clienti.",
    nota:"Prezzo unico di realizzazione." },
  { id:"app-su-misura", nome:"App su Misura", prezzo:499, periodo:"singolo", da:true,
    desc:"Un'app costruita sulle tue esigenze: funzioni personalizzate, grafica dedicata e pubblicazione guidata.",
    nota:"Prezzo di partenza; preventivo gratuito in base alle funzioni." },
  { id:"gestione-app", nome:"Gestione app", prezzo:30, periodo:"mese",
    desc:"Manutenzione e gestione della tua app: aggiornamenti, controlli e assistenza continua.",
    nota:"Canone mensile, IVA inclusa." },
  { id:"email-marketing", nome:"Email marketing", prezzo:29.99, periodo:"mese",
    desc:"Campagne email verso i tuoi contatti: testi, invii programmati e cura della lista, nel rispetto delle regole antispam.",
    nota:"Canone mensile, IVA inclusa." }
];

const MANUALI_TITOLI = [
  "Facebook per la tua attività, passo passo",
  "Instagram per negozi e professionisti",
  "TikTok per farti conoscere",
  "Il tuo sito web senza pensieri",
  "Google Business: farti trovare dai clienti",
  "WhatsApp Business per vendere meglio",
  "Grafica facile per i social",
  "Video con lo smartphone per la tua attività",
  "Email marketing per piccole attività",
  "Vendere online: da dove iniziare",
  "Marketplace: annunci che vendono",
  "Recensioni online: chiederle e gestirle",
  "Sicurezza degli account: password e accessi",
  "Foto prodotto con il telefono"
];
const MANUALI = MANUALI_TITOLI.map(function(t, i){
  return { id:"manuale-"+(i+1), nome:"Manuale — "+t, prezzo:9.99, periodo:"singolo",
    desc:"Manuale illustrato con spiegazioni passo passo, esempi pratici ed errori da evitare.",
    nota:"Download dall'area privata dopo l'acquisto." };
});
MANUALI.push({ id:"manuali-pacchetto", nome:"Pacchetto completo Manuali (tutti e 14)", prezzo:29.99, periodo:"singolo",
  desc:"Tutti i 14 manuali illustrati in un unico pacchetto, a un prezzo speciale.",
  nota:"Conviene: 14 manuali a meno del prezzo di 3." });

const CORSI_TITOLI = [
  "Intelligenza Artificiale da zero",
  "Intelligenza Artificiale per il lavoro d'ufficio",
  "Intelligenza Artificiale per negozio e bottega",
  "Intelligenza Artificiale per scrivere bene",
  "Intelligenza Artificiale per studiare e informarsi",
  "Intelligenza Artificiale per immagini e foto",
  "Intelligenza Artificiale per voce e trascrizioni",
  "Intelligenza Artificiale per numeri e tabelle",
  "Intelligenza Artificiale: sicurezza e regole",
  "Intelligenza Artificiale: il metodo quotidiano"
];
const CORSI = CORSI_TITOLI.map(function(t, i){
  return { id:"corso-"+(i+1), nome:"Corso — "+t, prezzo:9.99, periodo:"singolo",
    desc:"Corso online dell'Accademia Bisesi Gianluca con lezioni, video-lezioni ed esame finale. Attestato incluso.",
    nota:"Attestato nominativo incluso nel prezzo." };
});
CORSI.push({ id:"corsi-pacchetto", nome:"Pacchetto Accademia — tutti i corsi", prezzo:39.99, periodo:"sempre",
  desc:"Accesso a tutti i corsi dell'Accademia Bisesi Gianluca, presenti e futuri, con attestati inclusi.",
  nota:"Prezzo unico, per sempre." });

const PRODOTTI_EXTRA = [
  { id:"vetrina-duo", nome:"Card Vetrina Duo", prezzo:4.99, periodo:"anno",
    desc:"La card sconti annuale per risparmiare nelle attività aderenti: un anno di occasioni a un prezzo piccolo.",
    nota:"Attiva da febbraio 2027.", arrivo:true }
];

const CATALOGO = SERVIZI.concat(MANUALI, CORSI, PRODOTTI_EXTRA);
function trovaItem(id){ return CATALOGO.find(function(x){ return x.id===id; }); }

/* ---------------- Formattazione ---------------- */
function fmtPrezzo(n){
  const s = n.toFixed(2).replace(".", ",").replace(/,00$/, "");
  return s + " €";
}
function suffisso(item){
  if(item.periodo==="sempre") return "PER SEMPRE";
  if(item.periodo==="mese") return "/mese";
  if(item.periodo==="anno") return "/anno";
  return "";
}
function etichettaPrezzo(item){
  return (item.da ? "da " : "") + fmtPrezzo(item.prezzo) + (item.periodo==="sempre" ? "" : "");
}

/* ---------------- Carrello (localStorage) ---------------- */
const CHIAVE_CARRELLO = "prezzipazzi_carrello";
function leggiCarrello(){
  try{ return JSON.parse(localStorage.getItem(CHIAVE_CARRELLO)) || {}; }
  catch(e){ return {}; }
}
function salvaCarrello(c){
  localStorage.setItem(CHIAVE_CARRELLO, JSON.stringify(c));
  aggiornaContatore();
}
function aggiungiAlCarrello(id){
  const item = trovaItem(id);
  if(!item || item.arrivo) return;
  const c = leggiCarrello();
  c[id] = (c[id]||0) + 1;
  salvaCarrello(c);
  const btn = document.querySelector('[data-add="'+id+'"]');
  if(btn){
    const old = btn.textContent;
    btn.textContent = "Aggiunto ✓";
    setTimeout(function(){ btn.textContent = old; }, 1200);
  }
}
function impostaQty(id, q){
  const c = leggiCarrello();
  if(q<=0) delete c[id]; else c[id]=q;
  salvaCarrello(c);
  if(document.body.dataset.page==="carrello") renderCarrello();
  if(document.body.dataset.page==="checkout") renderRiepilogo();
}
function totaliCarrello(){
  const c = leggiCarrello();
  let una=0, mese=0, anno=0, n=0;
  Object.keys(c).forEach(function(id){
    const item = trovaItem(id); if(!item) return;
    const q = c[id]; n += q;
    if(item.periodo==="mese") mese += item.prezzo*q;
    else if(item.periodo==="anno") anno += item.prezzo*q;
    else una += item.prezzo*q;
  });
  return { una:una, mese:mese, anno:anno, pezzi:n };
}
function aggiornaContatore(){
  const t = totaliCarrello();
  document.querySelectorAll(".cart-count").forEach(function(el){
    el.textContent = t.pezzi;
    el.style.display = t.pezzi>0 ? "flex" : "none";
  });
}

/* ---------------- Rendering catalogo ---------------- */
function cardHTML(item){
  let badge = "";
  if(item.arrivo) badge = '<span class="badge arrivo">In arrivo — febbraio 2027</span>';
  else if(item.periodo==="sempre") badge = '<span class="badge">Per sempre</span>';
  else if(item.periodo==="mese") badge = '<span class="badge blu">Al mese</span>';
  else if(item.periodo==="anno") badge = '<span class="badge blu">All\'anno</span>';
  const btn = item.arrivo
    ? '<button class="btn btn-navy" disabled>Non ancora disponibile</button>'
    : '<button class="btn btn-navy" data-add="'+item.id+'">Aggiungi al carrello</button>';
  return '<article class="card">' + badge +
    '<h3>'+item.nome+'</h3><p>'+item.desc+'</p>' +
    '<div class="prezzo">'+etichettaPrezzo(item)+(item.periodo==="sempre" ? ' <small>PER SEMPRE</small>' : (item.periodo==="mese" ? ' <small>/mese</small>' : (item.periodo==="anno" ? ' <small>/anno</small>' : '')))+'</div>' +
    (item.nota ? '<div class="nota">'+item.nota+'</div>' : '') + btn + '</article>';
}
function renderIn(idCont, items){
  const el = document.getElementById(idCont);
  if(el) el.innerHTML = items.map(cardHTML).join("");
}
function collegaPulsanti(){
  document.querySelectorAll("[data-add]").forEach(function(b){
    b.addEventListener("click", function(){ aggiungiAlCarrello(b.dataset.add); });
  });
}

/* ---------------- Pagina carrello ---------------- */
function renderCarrello(){
  const box = document.getElementById("carrello-box");
  if(!box) return;
  const c = leggiCarrello();
  const ids = Object.keys(c).filter(function(id){ return trovaItem(id); });
  if(ids.length===0){
    box.innerHTML = '<div class="vuoto"><h2>Il carrello è vuoto</h2><p>Guarda i servizi e i prodotti e aggiungi quello che ti serve.</p>' +
      '<p style="margin-top:14px"><a class="btn btn-gold" href="servizi.html">Vedi i servizi</a> <a class="btn btn-navy" href="prodotti.html">Vedi i prodotti</a></p></div>';
    return;
  }
  let righe = ids.map(function(id){
    const item = trovaItem(id), q = c[id];
    return '<tr><td><b>'+item.nome+'</b><br><small>'+item.nota+'</small></td>' +
      '<td>'+etichettaPrezzo(item)+(item.periodo==="sempre" ? ' PER SEMPRE' : suffisso(item))+'</td>' +
      '<td><span class="qty"><button data-dec="'+id+'" aria-label="Diminuisci">−</button> '+q+' <button data-inc="'+id+'" aria-label="Aumenta">+</button></span></td>' +
      '<td class="r">'+fmtPrezzo(item.prezzo*q)+'</td>' +
      '<td class="r"><button class="rimuovi" data-del="'+id+'">Rimuovi</button></td></tr>';
  }).join("");
  const t = totaliCarrello();
  let tot = '<div class="riga"><span>Da pagare ora (prezzi unici)</span><span>'+fmtPrezzo(t.una)+'</span></div>';
  if(t.mese>0) tot += '<div class="riga"><span>Canone mensile (servizi al mese)</span><span>'+fmtPrezzo(t.mese)+' /mese</span></div>';
  if(t.anno>0) tot += '<div class="riga"><span>Canone annuale</span><span>'+fmtPrezzo(t.anno)+' /anno</span></div>';
  tot += '<div class="riga tot"><span>Totale di oggi</span><span>'+fmtPrezzo(t.una + t.mese + t.anno)+'</span></div>' +
    '<p style="font-size:.85rem;color:var(--muted);margin-top:8px">Tutti i prezzi sono IVA inclusa. I canoni mensili e annuali si rinnovano per i periodi successivi; i prezzi «per sempre» si pagano una sola volta.</p>';
  box.innerHTML = '<table class="carrello"><thead><tr><th>Articolo</th><th>Prezzo</th><th>Quantità</th><th class="r">Importo</th><th></th></tr></thead><tbody>' +
    righe + '</tbody></table>' +
    '<div class="totali"><h2 style="color:var(--navy);font-size:1.1rem;margin-bottom:8px">Riepilogo</h2>' + tot + '</div>' +
    '<div class="azioni"><button class="btn btn-outline" style="color:var(--navy);border-color:var(--navy)" id="svuota">Svuota carrello</button>' +
    '<a class="btn btn-gold" href="checkout.html">Vai al checkout</a></div>';
  box.querySelectorAll("[data-inc]").forEach(function(b){ b.addEventListener("click", function(){ impostaQty(b.dataset.inc, (leggiCarrello()[b.dataset.inc]||0)+1); }); });
  box.querySelectorAll("[data-dec]").forEach(function(b){ b.addEventListener("click", function(){ impostaQty(b.dataset.dec, (leggiCarrello()[b.dataset.dec]||0)-1); }); });
  box.querySelectorAll("[data-del]").forEach(function(b){ b.addEventListener("click", function(){ impostaQty(b.dataset.del, 0); }); });
  const sv = document.getElementById("svuota");
  if(sv) sv.addEventListener("click", function(){ salvaCarrello({}); renderCarrello(); });
}

/* ---------------- Pagina checkout ---------------- */
function renderRiepilogo(){
  const el = document.getElementById("riepilogo-ordine");
  if(!el) return;
  const c = leggiCarrello();
  const ids = Object.keys(c).filter(function(id){ return trovaItem(id); });
  if(ids.length===0){
    el.innerHTML = '<h2>Riepilogo ordine</h2><p>Il carrello è vuoto: <a href="servizi.html">scegli prima un servizio o un prodotto</a>.</p>';
    return;
  }
  const t = totaliCarrello();
  let righe = ids.map(function(id){
    const item = trovaItem(id);
    return '<div class="riga"><span>'+item.nome+' × '+c[id]+'</span><span>'+fmtPrezzo(item.prezzo*c[id])+(item.periodo==="mese" ? ' /mese' : (item.periodo==="anno" ? ' /anno' : ''))+'</span></div>';
  }).join("");
  righe += '<div class="riga tot"><span>Totale di oggi</span><span>'+fmtPrezzo(t.una + t.mese + t.anno)+'</span></div>';
  if(t.mese>0) righe += '<div class="riga"><span>di cui canone mensile ricorrente</span><span>'+fmtPrezzo(t.mese)+' /mese</span></div>';
  el.innerHTML = '<h2>Riepilogo ordine</h2>' + righe +
    '<p style="font-size:.85rem;color:var(--muted);margin-top:8px">Prezzi IVA inclusa.</p>';
}

function codiceOrdine(){
  const d = new Date();
  const p = function(n){ return String(n).padStart(2,"0"); };
  return "PP-" + d.getFullYear() + p(d.getMonth()+1) + p(d.getDate()) + "-" + Math.random().toString(36).slice(2,6).toUpperCase();
}

function initCheckout(){
  const form = document.getElementById("form-ordine");
  if(!form) return;
  renderRiepilogo();
  form.addEventListener("submit", function(ev){
    ev.preventDefault();
    const t = totaliCarrello();
    if(t.pezzi===0){ alert("Il carrello è vuoto: aggiungi almeno un articolo prima di ordinare."); return; }
    const nome = document.getElementById("f-nome").value.trim();
    const email = document.getElementById("f-email").value.trim();
    if(!nome || !email){ alert("Inserisci nome ed email: servono per completare l'ordine."); return; }
    const ordine = {
      codice: codiceOrdine(),
      data: new Date().toISOString(),
      cliente: {
        nome: nome,
        email: email,
        telefono: document.getElementById("f-tel").value.trim(),
        note: document.getElementById("f-note").value.trim()
      },
      carrello: leggiCarrello(),
      totaleOggi: t.una + t.mese + t.anno,
      canoneMese: t.mese,
      canoneAnno: t.anno,
      stato: "in attesa di pagamento PayPal"
    };
    try{
      const ordini = JSON.parse(localStorage.getItem("prezzipazzi_ordini") || "[]");
      ordini.push(ordine);
      localStorage.setItem("prezzipazzi_ordini", JSON.stringify(ordini));
    }catch(e){}
    salvaCarrello({});
    const esito = document.getElementById("esito-ordine");
    esito.innerHTML = '<div class="msg-ok"><b>Ordine '+ordine.codice+' registrato.</b><br>' +
      'Grazie '+nome+'. Per completare l\'acquisto paga con PayPal usando il pulsante qui sotto, indicando il codice ordine <b>'+ordine.codice+'</b> nella causale. ' +
      'Appena il pagamento risulta, attiviamo il servizio o ti consegniamo il prodotto e ti avvisiamo via email.</div>';
    esito.scrollIntoView({behavior:"smooth"});
    form.reset();
    renderRiepilogo();
    mostraPulsantePayPal(ordine);
  });
}

function mostraPulsantePayPal(ordine){
  const btn = document.getElementById("btn-paypal");
  if(!btn) return;
  btn.style.display = "inline-block";
  btn.onclick = function(){
    if(CONFIG.PAYPAL_PAYMENT_URL){
      window.open(CONFIG.PAYPAL_PAYMENT_URL, "_blank");
    } else {
      alert("Collegamento PayPal in attivazione: il tuo ordine " + ordine.codice +
        " è registrato. Ti invieremo via email le istruzioni per pagare con PayPal indicando il codice ordine.");
    }
  };
}

/* STRIPE — NON ATTIVO. A gennaio 2027, con l'account Stripe pronto, impostare
   CONFIG.STRIPE_ENABLED = true e CONFIG.STRIPE_PAYMENT_URL con il link di
   pagamento Stripe: il pulsante carta nel checkout si attiverà da solo. */
function pagaConStripe(){
  if(!CONFIG.STRIPE_ENABLED || !CONFIG.STRIPE_PAYMENT_URL) return;
  window.open(CONFIG.STRIPE_PAYMENT_URL, "_blank");
}

/* ---------------- Form contatti ---------------- */
function initContatti(){
  const form = document.getElementById("form-contatti");
  if(!form) return;
  form.addEventListener("submit", function(ev){
    ev.preventDefault();
    const nome = document.getElementById("c-nome").value.trim();
    if(!nome){ alert("Inserisci il tuo nome."); return; }
    const esito = document.getElementById("esito-contatti");
    esito.innerHTML = '<div class="msg-ok"><b>Messaggio pronto, grazie '+nome+'.</b><br>Il negozio online apre a breve: in questa fase ti ricontattiamo noi appena il modulo sarà attivo. Nel frattempo il messaggio è stato registrato in questa pagina.</div>';
    form.reset();
  });
}

/* ---------------- Avvio ---------------- */
document.addEventListener("DOMContentLoaded", function(){
  aggiornaContatore();
  renderIn("grid-servizi", SERVIZI);
  renderIn("grid-servizi-home", SERVIZI.slice(0,4));
  renderIn("grid-manuali", MANUALI);
  renderIn("grid-corsi", CORSI);
  renderIn("grid-extra", PRODOTTI_EXTRA);
  renderIn("grid-prodotti-home", CORSI.slice(-1).concat(MANUALI.slice(-1), PRODOTTI_EXTRA));
  collegaPulsanti();
  if(document.body.dataset.page==="carrello") renderCarrello();
  if(document.body.dataset.page==="checkout") initCheckout();
  initContatti();
  const btnStripe = document.getElementById("btn-stripe");
  if(btnStripe){
    if(CONFIG.STRIPE_ENABLED){ btnStripe.disabled = false; btnStripe.addEventListener("click", pagaConStripe); }
  }
});
