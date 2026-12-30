/* PrezziPazzi.store — animazioni della home: ingresso allo scroll e contatori.
   File separato: NON tocca js/app.js (catalogo, carrello e checkout restano invariati).
   Le classi .reveal vengono aggiunte da qui: se il JS non parte, la pagina resta
   comunque tutta visibile. */
document.addEventListener("DOMContentLoaded", function(){
  var ridotto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function impostaContatoriFinali(){
    document.querySelectorAll(".numero[data-count]").forEach(function(el){
      el.textContent = el.getAttribute("data-count");
    });
  }
  function avviaContatori(box){
    box.querySelectorAll(".numero[data-count]").forEach(function(el){
      var arrivo = parseInt(el.getAttribute("data-count"), 10) || 0;
      var inizio = null, durata = 1300;
      function passo(ts){
        if(!inizio) inizio = ts;
        var p = Math.min((ts - inizio) / durata, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(arrivo * eased);
        if(p < 1) requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    });
  }

  if(ridotto || !("IntersectionObserver" in window)){
    impostaContatoriFinali();
    return;
  }

  /* Bersagli dell'ingresso animato: blocchi di sezione, singole card e punti di forza */
  var bersagli = document.querySelectorAll(
    ".demo, .titolo-sez, .passi-line, .accademia, .box-giallo, .card, .punto"
  );
  bersagli.forEach(function(el){ el.classList.add("reveal"); });

  /* Ritardo sfalsato per le card e i punti dentro la stessa griglia */
  document.querySelectorAll(".grid, .punti").forEach(function(griglia){
    Array.prototype.forEach.call(griglia.children, function(figlio, i){
      if(figlio.classList.contains("reveal")) figlio.style.transitionDelay = (i * 0.09) + "s";
    });
  });

  var osservatore = new IntersectionObserver(function(voci){
    voci.forEach(function(voce){
      if(voce.isIntersecting){
        voce.target.classList.add("in-view");
        if(voce.target.classList.contains("accademia")) avviaContatori(voce.target);
        osservatore.unobserve(voce.target);
      }
    });
  }, { threshold: 0.15 });

  bersagli.forEach(function(el){ osservatore.observe(el); });
});
