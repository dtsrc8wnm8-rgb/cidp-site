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
  });
})();
