const VRAGEN=`Noem iets dat je op een boterham doet
Wat is de beste ijssmaak?
Noem een stad in België
Welk dier wil je het liefst als huisdier?
Wat is het vervelendste huishoudelijke werk?
Noem iets dat geel is
Wat is de leukste dag van de week?
Noem een beroemde Belg
Wat neem je zeker mee op vakantie?
Noem een saus bij frietjes
Wat is de mooiste kleur?
Noem een groente die kinderen niet lusten
Wat doe je als eerste als je wakker wordt?
Noem een land waar je op reis wil
Welke superkracht wil je hebben?
Noem iets dat je in een frigo vindt
Wat is het beste pizzabeleg?
Noem een muziekinstrument
Wat drink je op een terras?
Noem een sport met een bal
Wat is het engste dier?
Noem een Disneyfilm
Wat is het beste seizoen?
Noem iets dat altijd te laat komt
Wat eet je bij de film?
Noem een beroep met een uniform
Wat koop je bij de bakker?
Noem iets dat stinkt
Wat is de beste smaak chips?
Noem een spel voor op café
Welk getal tussen 1 en 10?
Noem iets dat je kwijtraakt
Wat is het lekkerste ontbijt?
Noem een automerk
Wat doe je op een regenachtige zondag?
Noem een sprookjesfiguur
Wat is het beste feest van het jaar?
Noem iets dat je in een zwembad ziet
Welke app gebruik je het meest?
Noem een zangeres
Wat zit er in elke handtas?
Noem een boerderijdier
Wat is het lekkerste fruit?
Noem iets ronds
Wat bestel je bij de Chinees?
Noem een reden om te laat te komen
Wat doe je als de wifi uitvalt?
Noem een Belgisch biermerk
Wat is de romantischste stad?
Noem iets dat duurder wordt
Wat zou je redden uit een brandend huis?
Noem een vak op school
Welk dier zou de beste president zijn?
Noem iets dat je op een camping nodig hebt
Wat is het beste karaokenummer?
Noem een kledingstuk voor de winter
Wat is de slechtste kleur voor een auto?
Noem iets kleins dat iedereen ergert
Wat is het lekkerste bij de frituur, naast frietjes?
Noem een superheld
Wat doe je in de trein?
Noem iets dat je nooit uitleent
Wat is het beste dessert?
Noem een vogel
Wat is het gevaarlijkste beroep?
Noem iets met wielen
Wat zeg je als je je teen stoot?
Noem een tv-programma van vroeger
Wat is de beste plek in de cinema?
Noem een kaassoort
Waar ben je het bangst voor?
Noem iets dat plakt
Wat is het meest overschatte eten?
Noem een grote rivier
Wat eet je met Kerstmis?
Noem iets dat je alleen in Nederland vindt
Wat is de beste soort pasta?
Noem een dansmove
Wat is het nuttigste apparaat in de keuken?
Noem een kruid of specerij
Wat koop je op een festival?
Noem een fictief monster
Wat is de ideale temperatuur buiten?
Noem iets dat snel op is
Wat is de beste wc-lectuur?
Noem een muziekgroep
Hoe laat ga je slapen op een weekdag?
Noem iets dat lawaai maakt
Wat is het beste cadeau voor een kind van zes?
Noem een bloem
Wat doe je met een miljoen euro?
Noem iets dat je in je broekzak hebt
Wat is het beste broodje van de broodjeszaak?
Noem een zeedier
Wat is de ergste file van België?
Noem een woord dat je tegen een hond zegt
Wat is het beste kampspel?
Noem iets dat je in de Ardennen doet
Welke emoji gebruik je het meest?
Noem een grappige naam voor een kat`.split('\n');
const meeVraag=(r,R)=>schudMet(zaai(r),VRAGEN)[R%VRAGEN.length];
