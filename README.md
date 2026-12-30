# Spelletjes aan tafel

Local multiplayer spelletjes voor op de gsm, op [games.arnodece.com](https://games.arnodece.com). Draait op de Docker-node, achter de cloudflared-tunnel.

- `frontend/`: nginx met de spelletjes in `site/`, zonder buildstap. Geeft `/r/` door aan de backend.
- `backend/`: verbindt gsm's in hetzelfde spel. Eén gsm beheert een kamer, de andere lezen mee en sturen kleine berichten. Alles staat in het geheugen; na een herstart zetten de gsm's de stand zelf terug.

Starten of bijwerken: `docker compose up -d --build` in `/root/games` op de Docker-node. Die heeft geen toegang tot deze repo als ze privé is; zet de code er dan op met `git archive main | ssh root@NODE "tar x -C /root/games"`. De poort staat in `.env` (`PORT=`). Status: `/health`. Testen: `cd backend && npm test`.

## De site

- `discobal/`: muziekbingo. `songs.json` bevat de nummers: id, artiest, titel, jaar, groep (1) of solo (0), preview-id van Spotify. Ook `tijdlijn/` gebruikt dit bestand.
- `discobal/kaart/`: bingokaart voor spelers. Verbonden kaarten zien elkaar (`mini.js`), en elkaars antwoord zodra de tijd om is.
- `tijdlijn/`: nummers op volgorde van jaar leggen, op één gsm of met `tijdlijn/speler/` elk op een eigen gsm. De muziek speelt op de gsm die het spel leidt; de anderen krijgen het nummer pas te zien bij het antwoord. `lijn.js` is gedeeld.
- `kort-van-stof/`: omschrijven met woorden van één lettergreep. De kaarten staan in `kaarten.js`.
- `zing-het/`: als eerste een liedje zingen met een bepaald woord. De woorden staan in `woorden.js`.
- `codewoord/`: woorden zoeken met hints. Het bord en de sleutel komen uit dezelfde code van vijf letters; wijzig je de woordenlijst, dan klopt een lopend spel niet meer.
- `codewoord/sleutel/`: geheime sleutel voor de spionnenbazen
- `broodje-aap/`: raad wie de waarheid zegt. Vragen en echte antwoorden staan in `vragen.js`.
- `meelopers/`: antwoord zoals de meerderheid. Met `meelopers/bordje/` als schrijfbordje.
- `handjeklap/`: roep en zoek dezelfde actie, elk op een eigen gsm
- `basis.css` en `basis.js`: gedeeld door de spelletjes

- `tv/`: het grote scherm, voor een laptop, tv-browser of Chromecast. Toont alleen wat iedereen mag zien en speelt de muziek en geluiden. De eerste gsm die de code scant (`scherm/`) is de afstandsbediening.
- `scherm.js`: stuurt wat er op het grote scherm mag staan. Elk spel kiest dat zelf met `tv:` in `kamer(...)`; zet er nooit iets geheims in. `Speler` werkt als `Audio`, maar speelt op het grote scherm zolang dat er is.
- Het grote scherm haalt een nummer in zijn geheel op en speelt het via Web Audio, net als de effecten, want de ingebouwde speler van een Chromecast start traag of niet. Bij Bingo gebeurt dat al zodra de bal stilstaat.
- Speelt het grote scherm na 6 seconden (13 als het nog laadt) geen muziek, dan neemt de gsm het over. Op `scherm/` kan je de muziek testen en zelf kiezen waar ze speelt.
- `mee/`: spelers scannen één code op het grote scherm en geven hun naam in. De lijst staat op het scherm, en `volg.js` brengt elke gsm mee van spel naar spel, op de juiste plaats (`metPloeg` in `scherm.js` vult de namen in). Dat loopt via een eigen kamer (`lobby`), zodat gsm's nooit krijgen wat enkel voor het scherm is.
- Aftellende getallen lopen via `cijfers()` in `basis.js`: elk cijfer is even breed, zodat niets verspringt.
- Een gsm verstuurt zijn berichten een voor een, en opnieuw als de server het druk heeft. De limieten per adres in `backend/server.js` zijn op een vol huis berekend, want thuis deelt iedereen één adres.
- Cast je vanaf een laptop, dan toont de tv een code en wordt de gsm die ze scant de afstandsbediening. De startpagina, elk spel en `scherm/` tonen of je verbonden bent, en waarmee. "Loskoppelen" stopt ook de Chromecast. Is het scherm langer dan een halfuur weg, dan vervalt de sessie vanzelf.
- Bij Bingo toont de afstandsbediening de eigen kaart (`discobal/kaart/` in een frame), want de bal draait dan op het grote scherm.
- `geluid.js`: geluidseffecten, zonder bestanden. `fx('goed')` speelt ze op de juiste plek. `confetti.js` is canvas-confetti (ISC-licentie).
- Casten vanaf een gsm gebruikt DashCast, een publieke ontvanger-app van iemand anders die een webpagina op de Chromecast opent. Wil je dat niet, registreer dan een eigen ontvanger bij Google met `tv/` als adres en pas `DASHCAST` in `scherm/spel.js` aan. Alleen `tv/` en `scherm/` mogen scripts van Google laden.
- `sync.js`: verbindt gsm's via de backend. Dat is altijd optioneel: elk spel werkt ook zonder. Waar gsm's hetzelfde moeten zien, volgt dat uit de code in de QR.
- `sw.js`: bewaart de site op de gsm, zodat ze na een eerste bezoek ook zonder internet opent. Zet nieuwe bestanden in de lijst bovenaan.

## Veiligheid en privacy

- Een kamer heeft een willekeurige code (24^8) en een aparte sleutel. Alleen de gsm die het spel leidt heeft die sleutel, en alleen die kan de score aanpassen. De server weigert alle andere.
- De eerste gsm die een naam kiest, houdt die. Een andere gsm kan niet drukken of antwoorden voor die speler, tot de spelleider de naam losmaakt of die gsm 2 minuten weg is.
- Een code werkt hoogstens 24 uur. "Nieuwe code maken" sluit iedereen met de oude code uit.
- Ontvangen tekst kan nooit code worden, en de pagina's voeren alleen scripts uit eigen bestanden uit (Content-Security-Policy). Zet scripts dus altijd in een bestand.
- Per adres is het aantal kamers en verbindingen beperkt. Er komt niets op schijf.
- Bezoeken worden zonder cookies geteld door `visits.py` van het monitoringproject: de pagina en welk spel gestart is, nooit codes, namen of antwoorden. Open eenmalig `/#ignore-me` om je eigen bezoeken niet mee te tellen.
