# Spelletjes aan tafel

Local multiplayer spelletjes voor op de gsm, op [games.arnodece.com](https://games.arnodece.com). Statische site zonder buildstap, gehost op GitHub Pages.

- `discobal/`: muziekbingo. `songs.json` bevat de nummers: id, artiest, titel, jaar, groep (1) of solo (0), preview-id van Spotify. Ook `tijdlijn/` gebruikt dit bestand.
- `discobal/kaart/`: bingokaart voor spelers
- `tijdlijn/`: nummers op volgorde van jaar leggen
- `kort-van-stof/`: omschrijven met woorden van één lettergreep. De kaarten staan in `kaarten.js`.
- `zing-het/`: als eerste een liedje zingen met een bepaald woord. De woorden staan in `woorden.js`.
- `basis.css` en `basis.js`: gedeeld door de spelletjes

Lokaal testen: `python3 -m http.server`
