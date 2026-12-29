# games-sync

Kleine server die gsm's in hetzelfde spel verbindt, op `games-sync.arnodece.com`. Zonder server blijven alle spelletjes werken.

- Eén gsm beheert een kamer en publiceert de stand. De andere lezen mee en sturen kleine berichten terug.
- Alles staat in het geheugen. Een kamer verdwijnt na 12 uur zonder gebruik en na een herstart. De gsm's zetten de stand dan zelf terug.
- Starten of bijwerken: `docker compose up -d --build`
- Testen: `npm test`
- Status: `/health`
