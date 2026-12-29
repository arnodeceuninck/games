# Spelletjes aan tafel

Local multiplayer spelletjes voor op de gsm, op [games.arnodece.com](https://games.arnodece.com). Statische site zonder buildstap, gehost op GitHub Pages.

- `discobal/`: muziekbingo. `songs.json` bevat de nummers: id, artiest, titel, jaar, groep (1) of solo (0), preview-id van Spotify. Ook `tijdlijn/` gebruikt dit bestand.
- `discobal/kaart/`: bingokaart voor spelers
- `tijdlijn/`: nummers op volgorde van jaar leggen
- `kort-van-stof/`: omschrijven met woorden van één lettergreep. De kaarten staan in `kaarten.js`.
- `zing-het/`: als eerste een liedje zingen met een bepaald woord. De woorden staan in `woorden.js`.
- `codewoord/`: woorden zoeken met hints. Het bord en de sleutel komen uit dezelfde code van vijf letters; wijzig je de woordenlijst, dan klopt een lopend spel niet meer.
- `codewoord/sleutel/`: geheime sleutel voor de spionnenbazen
- `broodje-aap/`: raad wie de waarheid zegt. Vragen en echte antwoorden staan in `vragen.js`.
- `meelopers/`: antwoord zoals de meerderheid. Met `meelopers/bordje/` als schrijfbordje.
- `handjeklap/`: roep en zoek dezelfde actie, elk op een eigen gsm
- `basis.css` en `basis.js`: gedeeld door de spelletjes

- `sync.js`: verbindt gsm's via de kleine server in `server/`. Dat is altijd optioneel: elk spel werkt ook zonder. Waar gsm's hetzelfde moeten zien, volgt dat uit de code in de QR.
- `sw.js`: bewaart de site op de gsm, zodat ze na een eerste bezoek ook zonder internet opent. Zet nieuwe bestanden in de lijst bovenaan.

Lokaal testen: `python3 -m http.server`, en `ORIGINS=http://localhost:8000 node server/server.js` voor de server.
