// Einfache Bedienung: größere Ziele, mehr Abstand, −/+ statt Ziehen. Wahl bleibt im Browser gespeichert.
(function () {
  var KEY = 'cidp-einfach';
  var root = document.documentElement;
  var isOn = false;
  try { isOn = localStorage.getItem(KEY) === '1'; } catch (e) { /* ohne Speicher gilt: aus */ }
  root.classList.toggle('einfach', isOn); // vor dem ersten Zeichnen, damit nichts springt

  document.addEventListener('DOMContentLoaded', function () {
    var list = document.querySelector('.nav ul');
    if (list) {
      var li = document.createElement('li');
      li.innerHTML = '<button class="einfach-toggle" type="button">Einfache Bedienung</button>';
      var btn = li.firstChild;
      btn.setAttribute('aria-pressed', String(isOn));
      btn.addEventListener('click', function () {
        isOn = !isOn;
        root.classList.toggle('einfach', isOn);
        btn.setAttribute('aria-pressed', String(isOn));
        try { localStorage.setItem(KEY, isOn ? '1' : '0'); } catch (e) { /* gilt dann nur bis zum Neuladen */ }
      });
      list.appendChild(li);

      // Vorlesen: sichtbarer Seiteninhalt, langsam und Satz für Satz (lange Stücke bricht Chrome nach ca. 15 s ab).
      if ('speechSynthesis' in window) {
        var liV = document.createElement('li');
        liV.innerHTML = '<button class="einfach-toggle" type="button" aria-pressed="false">Vorlesen</button>';
        var vbtn = liV.firstChild;
        // Hinweis für Handys: Im Lautlos-Modus bleibt die Sprachausgabe stumm (vor allem auf dem iPhone).
        var hinweis = document.createElement('p');
        var hinweisTimer;
        hinweis.setAttribute('role', 'status');
        hinweis.hidden = true;
        hinweis.textContent = 'Kein Ton? Dann bitte die Stummschaltung Ihres Handys ausschalten.';
        hinweis.style.cssText = 'position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:50;max-width:26rem;margin:0 auto;padding:0.9rem 1.1rem;background:var(--ink);color:var(--paper);border-radius:var(--radius);font:600 var(--step--1)/1.35 var(--font-body);text-align:center;';
        document.body.appendChild(hinweis);
        var stop = function () { speechSynthesis.cancel(); vbtn.setAttribute('aria-pressed', 'false'); hinweis.hidden = true; clearTimeout(hinweisTimer); };
        vbtn.addEventListener('click', function () {
          if (vbtn.getAttribute('aria-pressed') === 'true') { stop(); return; }
          var saetze = (document.querySelector('main') || document.body).innerText.match(/\S.*?(?:[.!?]+(?=\s)|$)/gm) || [];
          saetze.forEach(function (satz, i) {
            // Abkürzungen Buchstabe für Buchstabe sprechen; weitere in der Klammer mit | anhängen.
            var u = new SpeechSynthesisUtterance(satz.replace(/\b(?:CIDP)\b/gi, function (w) { return w.toUpperCase().split('').join(' '); }));
            u.lang = 'de-DE';
            u.rate = 0.8;
            if (i === saetze.length - 1) u.onend = function () { if (!speechSynthesis.pending) vbtn.setAttribute('aria-pressed', 'false'); };
            speechSynthesis.speak(u);
          });
          if (!saetze.length) return;
          vbtn.setAttribute('aria-pressed', 'true');
          if (window.matchMedia('(pointer: coarse)').matches) { // nur auf Geräten mit Touch-Bedienung
            hinweis.hidden = false;
            clearTimeout(hinweisTimer);
            hinweisTimer = setTimeout(function () { hinweis.hidden = true; }, 8000);
          }
        });
        // Im Begleiter wechselt ein Klick die Ansicht, der alte Text würde sonst weiterlaufen.
        document.addEventListener('click', function (ev) { if (ev.target.closest('#app a, #app button')) stop(); });
        window.addEventListener('pagehide', function () { speechSynthesis.cancel(); });
        list.appendChild(liV);
      }
    }

    // −/+ neben jedem Schieberegler; per CSS nur in der einfachen Bedienung sichtbar.
    document.querySelectorAll('.range input[type="range"]').forEach(function (input) {
      var label = document.querySelector('label[for="' + input.id + '"]');
      var name = label ? label.textContent.trim() : 'Wert';
      [['−', 'verringern', -1], ['+', 'erhöhen', 1]].forEach(function (d) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'step-btn';
        b.textContent = d[0];
        b.setAttribute('aria-label', name + ' ' + d[1]);
        b.addEventListener('click', function () {
          if (d[2] < 0) input.stepDown(); else input.stepUp();
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        input.parentNode.insertBefore(b, d[2] < 0 ? input : input.nextSibling);
      });
    });

    // Ziffernblock: 0–9 setzt den Wert, +/− ändert um 1, Enter springt zur nächsten Frage.
    var ranges = Array.prototype.slice.call(document.querySelectorAll('.range input[type="range"]'));
    ranges.forEach(function (input, i) {
      input.addEventListener('keydown', function (ev) {
        if (/^[0-9]$/.test(ev.key)) input.value = ev.key;
        else if (ev.key === '+') input.stepUp();
        else if (ev.key === '-') input.stepDown();
        else if (ev.key === 'Enter') {
          var next = ranges[i + 1] || (input.form && input.form.querySelector('[type="submit"]'));
          if (next) next.focus();
          ev.preventDefault();
          return;
        } else return;
        ev.preventDefault();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
  });
})();
