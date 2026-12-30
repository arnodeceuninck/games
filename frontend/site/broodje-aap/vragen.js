// question | true answer
const VRAGEN=`Wat is het nationale dier van Schotland?|De eenhoorn
Welke vorm hebben de uitwerpselen van een wombat?|Kubusjes
Wat verkocht Nintendo toen het bedrijf in 1889 begon?|Speelkaarten
Tegen welk dier voerde het Australische leger in 1932 een “oorlog”, die het verloor?|De emoe
Waarvoor was bubbeltjesplastic oorspronkelijk bedoeld?|Als behang
Waarvoor diende de boetseerklei Play-Doh oorspronkelijk?|Om behang schoon te maken
Welk huisdier van de astronoom Tycho Brahe zou gestorven zijn nadat het te veel bier dronk?|Een eland
Welk dier nam de dichter Lord Byron mee naar de universiteit omdat honden verboden waren?|Een beer
Welke sport is ooit op de maan beoefend?|Golf
Welke sport van op het schoolplein was olympisch van 1900 tot 1920?|Touwtrekken
Waarvoor kon je tussen 1912 en 1948 olympische medailles winnen, naast sport?|Kunst, zoals beeldhouwen en literatuur
Hoelang duurde de kortste oorlog ooit, tussen Groot-Brittannië en Zanzibar?|Ongeveer 40 minuten
Hoe voorkomen slapende zeeotters dat ze wegdrijven van elkaar?|Ze houden elkaars pootjes vast
Waarmee proeft een vlinder?|Met zijn poten
Welke kleur heeft de huid van een ijsbeer onder zijn vacht?|Zwart
Welke kleur heeft het bloed van een degenkrab?|Blauw
Wat miste Mike, een beroemde Amerikaanse kip, 18 maanden lang?|Zijn kop
Welk dier heeft vingerafdrukken die sterk op die van mensen lijken?|De koala
Wat stroomde er in 1919 in een grote golf door de straten van Boston?|Melasse, een soort stroop
Wat stroomde er in 1814 door de straten van een wijk in Londen?|Bier
Wie was jarenlang ereburgemeester van het stadje Talkeetna in Alaska?|Een kat
Welk dier heeft een hoge rang in de Noorse koninklijke garde?|Een pinguïn
Welk dier diende als soldaat in het Poolse leger tijdens de Tweede Wereldoorlog?|Een beer
Wat was het eerste product waarvan de barcode in een winkel gescand werd?|Een pakje kauwgom
Wat was een van de eerste dingen die op eBay verkocht werden?|Een kapotte laserpointer
Waar keek de eerste webcam ter wereld naar?|Een koffiekan
Hoe heette Google in het begin?|BackRub
Van welk materiaal was de eerste computermuis?|Hout
Welk kledingstuk was voor vrouwen in Parijs op papier verboden tot 2013?|Een broek
Wat mag je in Singapore sinds 1992 niet zomaar verkopen?|Kauwgom
Van welk huisdier mag je er in Zwitserland niet maar één houden?|Een cavia
Wat gebruikten sommige Romeinen om hun tanden wit te maken?|Urine
Waarvan werden de snaren van tennisrackets vroeger gemaakt?|Dierendarmen
Welke groente was vroeger vaak paars?|De wortel
Welke saus werd in de jaren 1830 als medicijn verkocht?|Ketchup
Welk middel tegen stemmingsstoornissen zat tot rond 1950 in 7Up?|Lithium
Langs waar plast een kreeft?|Langs zijn kop
Hoe kunnen sommige schildpadden ademen onder water?|Via hun achterste
Wat doet een luiaard maar ongeveer één keer per week?|Naar het toilet gaan
Welke smaak kan een kat niet proeven?|Zoet
In welk land ligt een dorp dat Hell heet?|Noorwegen
Wat wint het beste koppel op het WK vrouwdragen in Finland?|Het gewicht van de vrouw in bier
Wat rollen ze elk jaar van een steile heuvel in het Engelse Gloucestershire?|Een kaas
Wat gooiden ze in Ieper vroeger van de toren?|Levende katten
Wat vond John Joseph Merlin uit Hoei uit in de 18e eeuw?|Rolschaatsen
Wie bedacht de naam van de dwergplaneet Pluto?|Een meisje van elf
Waarnaar ruikt de ruimte volgens astronauten?|Aangebrande biefstuk en heet metaal
Wat regent het volgens wetenschappers misschien diep in Neptunus?|Diamanten
Welk getal ontbreekt vaak in liften in Oost-Azië?|Vier
Wat eten veel Japanners met Kerstmis?|Kip van KFC
Wat is bij een struisvogel groter dan zijn hersenen?|Zijn oog
Wat hebben koeien volgens onderzoekers, net als mensen?|Een beste vriend
Wat krijgen geiten als ze in een andere groep opgroeien?|Een ander accent
Van welke diefstal werd Pablo Picasso in 1911 even verdacht?|Die van de Mona Lisa
Door welk dier zijn de bonen van de dure koffie kopi loewak eerst opgegeten?|De civetkat
Hoe noemen Italianen het apenstaartje in een mailadres?|Slakje
Wat betekent het woord waar de naam Canada van komt?|Dorp
Wat betekent orang-oetan in het Maleis?|Mens van het bos
Wat betekent karaoke letterlijk?|Leeg orkest
Van welk dier kwam een stof die vroeger als vanillesmaak gebruikt werd?|De bever
Welk dier kan honderden jaren oud worden?|De Groenlandse haai
Hoe noem je een groep flamingo’s in het Engels?|A flamboyance
Wat doet de Eiffeltoren in een warme zomer?|Hij wordt tot 15 centimeter hoger
Wat duurt op Venus langer dan een jaar?|Een dag`.split('\n').map(l=>l.split('|'));
// round R of a room: same question and same truth-teller on every phone
const aapVraag=(r,R)=>schudMet(zaai(r),VRAGEN)[R%VRAGEN.length];
const aapRonde=(r,n,R)=>{const rader=R%n,P=[...Array(n).keys()].slice(1).map(x=>(rader+x)%n);return{q:aapVraag(r,R),rader,P,waar:P[Math.floor(zaai(r+R+'w'+n)()*P.length)]}};
const aapRol=(q,liegt)=>`<span>${esc(q[0])}</span><b>${liegt?'Jij verzint iets':'Jij zegt de waarheid'}</b><span>Echt antwoord: <strong>${esc(q[1])}</strong></span>`;
