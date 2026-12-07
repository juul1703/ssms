/* Offline-cache voor de leeromgeving.

   Netwerk eerst, cache als vangnet. Je krijgt altijd de nieuwste versie
   van een bestand zolang je verbinding hebt, en pas als die er niet is
   valt hij terug op wat er lokaal bewaard is.

   De vorige opzet deed het omgekeerd, cache eerst. Daardoor bleef een
   telefoon oude bestanden tonen ook nadat er allang een nieuwe versie
   online stond, en hielp afsluiten en opnieuw openen niet.

   VERSIE hoeft nu niet meer per se omhoog bij elke wijziging, maar het
   blijft handig: het ruimt de oude cache op. */
var VERSIE = 'ssms-v204';
var BESTANDEN = ['./', './index.html', './les.html', './vak.html', './styles.css', './app.js',
  './rooster.js', './les.js', './lesextra.js', './vak.js', './lesblokken.js', './lesstof.js',
  './ssms-inhoud.js', './intro-college-1.js', './intro-college-3.js', './intro-college-5.js', './intro-midterm.js', './intro-endterm.js', './intro-h7.js', './intro-h9.js', './governance-college-1.js', './governance-college-2.js', './governance-college-3.js', './governance-college-4.js', './governance-college-5.js', './governance-college-6.js', './governance-college-7.js', './governance-college-9.js', './governance-college-10.js', './governance-midterm.js', './ps-college-1.js', './ps-college-2.js', './ps-college-3.js', './ps-college-4.js', './ps-college-5.js', './ps-college-6.js', './ps-midterm-1.js', './ps-midterm-2.js', './drm-conceptlist-1.js', './drm-conceptlist-2.js', './drm-conceptlist-3.js', './drm-college-1.js', './drm-college-2.js', './drm-college-4.js', './drm-college-5.js', './drm-h3.js', './drm-h4.js', './drm-ct2.js', './faw-college-1.js', './faw-summary.js', './faw-college-3.js', './faw-college-4.js', './faw-college-2.js', './society-college-1.js', './society-college-2.js', './society-college-3.js', './society-college-4.js', './society-college-5.js', './society-college-6.js', './society-college-7.js', './society-college-8.js', './society-college-9.js', './society-college-10.js', './society-college-11.js', './society-midterm.js', './recap-society.js', './overview-society.js', './recap-professional-skills.js', './recap-governance.js', './overview-governance.js', './recap-intro.js', './overview-intro.js', './vakken.js', './manifest.webmanifest'];

self.addEventListener('install', function(e){
  /* Elk bestand apart, en een mislukking mag de installatie niet slopen.
     Met addAll faalt de hele installatie zodra een van de bestanden
     ontbreekt, en dan wordt de service worker nooit vervangen. */
  e.waitUntil(caches.open(VERSIE).then(function(c){
    return Promise.all(BESTANDEN.map(function(pad){
      return c.add(pad).catch(function(){ /* ontbreekt: overslaan */ });
    }));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== VERSIE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  // Het rooster nooit uit de cache serveren: dat regelt rooster.js zelf.
  if (e.request.url.indexOf('mytimetable') > -1 || e.request.url.indexOf('ical') > -1) return;
  // Pdf's (course manuals) laten we helemaal met rust.
  if (/\.pdf($|\?)/i.test(e.request.url)) return;

  e.respondWith(
    fetch(e.request).then(function(res){
      /* Gelukt: dit is de verse versie. Meteen als vangnet bewaren voor
         de volgende keer dat je geen verbinding hebt. */
      var kopie = res.clone();
      caches.open(VERSIE).then(function(c){ c.put(e.request, kopie); });
      return res;
    }).catch(function(){
      /* Geen verbinding: pak wat er bewaard is, en anders het homescreen. */
      return caches.match(e.request).then(function(hit){
        return hit || caches.match('./index.html');
      });
    })
  );
});
