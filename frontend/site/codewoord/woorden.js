const W='appel bal bank bar batterij beer bed been berg bies blad blik bloem blok bom boog boom boor boot bord borstel bot brief bril broek brood brug bui bus cel cent cirkel club dak dam das deur dief diamant dokter doos draad draak duif duim eend ei eik engel ezel fee film fles fluit fout gang gat geest gids glas golf goud graf gras haak haan haar hak hamer hand hart hemel heks herder hond hoorn hotel huid ijs jas kaart kaas kabel kamp kanaal kano kanon kat kater keizer kelder kers kers ketting kever kip kist klok knoop koek koffer kok koning koor kop koper kraan krab kraai kroon kruis kwal kussen laars ladder lamp land lijn lijst lens leeuw licht lift lijm lint loper lood maan mand masker mast mat meer melk mes mier mijn mol molen motor muis muur muts naald nagel nest net neus noot oog oor oven paard pad paling pan pantser park pas pen peer piano piloot piraat plaat plank poes poort pop post pot prins punt raam rad raket rat regen reus ridder ring riem rits robot rok roos rots saus schaal schaap schaar schaduw schat scherm schip school schoen schop slang slot sneeuw spiegel spin spion spook spoor sprong staart stad steen stekker stem ster stoel storm straal strand strik stroom taart tafel tand tang tas tent tijger tol tong toren touw trap trein trom tuin uil vader val varken veer veld vis vlag vleugel vlieg vloer voet vogel vork vos vuur wacht wafel wagen wals wand water web weg wiel wijn wind winkel wolf wolk wortel zak zand zebra zee zegel zeil zon zout zwaan zwaard';
const LIJST=[...new Set(W.split(' '))];
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ';
const goedeCode=c=>/^[A-HJ-NP-Z]{5}$/.test(c);
// the same code gives the same words and key on every phone
function bord(code){
 let h=2166136261;for(const c of code)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const r=()=>{h=(h+0x6D2B79F5)>>>0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const eerst=r()<.5?0:1,T=['roze','blauw'];
 return{eerst,woorden:mix(LIJST).slice(0,25),sleutel:mix([...Array(9).fill(T[eerst]),...Array(8).fill(T[1-eerst]),...Array(7).fill('niets'),'bom'])};
}
const cel=(w,i,c,x='')=>`<button type="button" data-i="${i}" class="${c} ${w.length>7?'lang':''}" ${x}>${w}</button>`;
