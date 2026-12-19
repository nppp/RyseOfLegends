# Prompt per le illustrazioni di Ryse of Legends

Il gioco usa da solo le immagini che metti nella cartella `assets`, se hanno il nome giusto:

| Cartella | Contenuto | Nome del file |
|---|---|---|
| `assets/cards/` | illustrazione della carta (verticale, 3:4) | `<id>.png` (anche .jpg o .webp) |
| `assets/units/` | avatar sul campo di battaglia (figura intera, **sfondo trasparente**) | `<id>.png` |
| `assets/heroes/` | ritratto dell'eroe (quadrato) | `<fazione>.png` |
| `assets/maps/` | sfondi: foresta (`forest`, 16:9) e mappa della campagna (`m0`, 1000×640) | `forest.jpg`, `m0.jpg` |

Dopo aver aggiunto le immagini, lancia `node tools/build-manifest.js`: aggiorna `assets/manifest.js` con l'elenco delle immagini presenti.
Se manca l'avatar, sul campo viene usata l'illustrazione della carta; se manca anche quella, resta l'icona attuale.

**Stile comune (da aggiungere a ogni prompt):**
> Painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games, full-body character, three-quarter view facing right, dramatic rim lighting, rich detail, soft painterly background, no text, no border, vertical 3:4.

**Per gli avatar del campo (assets/units):**
> Same character, full body, standing, facing right, isolated on a transparent background (PNG), no ground, no text.

## Eroi (assets/heroes)

| File | Prompt |
|---|---|
| `umani.png` | Portrait of "Re Aldric", Sovrano degli Uomini: medieval human, polished steel armor with blue and silver heraldry, heroic leader, square format |
| `elfi.png` | Portrait of "Sylwen", Cacciatrice del Bosco: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, heroic leader, square format |
| `nonmorti.png` | Portrait of "Mor'ghul", Signore dei Non-morti: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, heroic leader, square format |
| `goblin.png` | Portrait of "Grizzak", Capo dei Goblin: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, heroic leader, square format |
| `draghi.png` | Portrait of "Ignivar", Signore dei Draghi: dragon or draconic being, red-orange scales, glowing embers and smoke, heroic leader, square format |
| `angeli.png` | Portrait of "Seraphiel", Voce del Cielo: celestial angelic being, white and gold armor, feathered wings, holy light, heroic leader, square format |

## Mappe (assets/maps)

- `forest.jpg` (16:9): isometric painted fantasy forest base seen from above, realistic style. A wooden palisade fort with towers in the center-left, a treehouse camp on a huge tree in the upper left, a river flowing diagonally from top-right to bottom-left with a small sailing boat at a wooden dock (bottom center), a wooden bridge across the river, a fenced training ground with straw dummies and archery targets in the upper right, a stone gate with a red banner and a road leaving the map in the bottom right. Dirt paths connect all places, dense lush forest all around, warm sunlight. No text. Positions used by the game for the buttons: treehouse 18%/30%, fort 35%/52%, boat 52%/72%, training 76%/32%, gate 92%/80%.
- `m0.jpg` (1000×640): painted fantasy region map, realistic style, an island surrounded by sea with forests, mountains, a lake and a swamp. A winding road connects these places (positions in pixels): Il Sentiero dei Rovi (120,520), Il Ponte Spezzato (230,430), Il Cimitero Antico (190,290), Il Bosco Sussurrante (330,190), Le Rovine del Tempio (470,270), La Palude Nera (560,410), Il Passo dei Venti (690,500), La Torre dell'Eremita (760,340), La Caverna Fumante (700,190), La Fortezza di Ossa (870,110). No text, no labels.

## Umani

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `hu_recluta.png` | Recluta | Comune | Fantasy creature named "Recluta": medieval human, polished steel armor with blue and silver heraldry |
| `hu_arciere.png` | Arciere del Villaggio | Comune | Fantasy creature named "Arciere del Villaggio": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |
| `hu_fante.png` | Fante con Lancia | Comune | Fantasy creature named "Fante con Lancia": medieval human, polished steel armor with blue and silver heraldry, watchful sentinel stance |
| `hu_scudiero.png` | Scudiero | Comune | Fantasy creature named "Scudiero": medieval human, polished steel armor with blue and silver heraldry, holding a large shield, heavily armored |
| `hu_balestriere.png` | Balestriere | Comune | Fantasy creature named "Balestriere": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |
| `hu_guardia.png` | Guardia Cittadina | Comune | Fantasy creature named "Guardia Cittadina": medieval human, polished steel armor with blue and silver heraldry, watchful sentinel stance, heavily armored |
| `hu_frate.png` | Frate Guaritore | Comune | Fantasy creature named "Frate Guaritore": medieval human, polished steel armor with blue and silver heraldry, healer with glowing hands |
| `hu_mercenario.png` | Mercenario | Comune | Fantasy creature named "Mercenario": medieval human, polished steel armor with blue and silver heraldry, fast, mounted or running |
| `hu_cavaliere.png` | Cavaliere | Comune | Fantasy creature named "Cavaliere": medieval human, polished steel armor with blue and silver heraldry, heroic champion pose |
| `hu_catapulta.png` | Catapulta | Comune | Fantasy creature named "Catapulta": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |
| `hu_capitano.png` | Capitano della Guardia | Normale | Fantasy creature named "Capitano della Guardia": medieval human, polished steel armor with blue and silver heraldry |
| `hu_paladino.png` | Paladino | Normale | Fantasy creature named "Paladino": medieval human, polished steel armor with blue and silver heraldry, holding a large shield, heavily armored |
| `hu_esploratore.png` | Esploratore Reale | Normale | Fantasy creature named "Esploratore Reale": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |
| `hu_sacerdotessa.png` | Sacerdotessa | Normale | Fantasy creature named "Sacerdotessa": medieval human, polished steel armor with blue and silver heraldry, healer with glowing hands |
| `hu_cavalleria.png` | Cavalleria Pesante | Normale | Fantasy creature named "Cavalleria Pesante": medieval human, polished steel armor with blue and silver heraldry, fast, mounted or running, heroic champion pose |
| `hu_ingegnere.png` | Ingegnere | Normale | Fantasy creature named "Ingegnere": medieval human, polished steel armor with blue and silver heraldry |
| `hu_generale.png` | Generale Valerius | Rara | Fantasy creature named "Generale Valerius": medieval human, polished steel armor with blue and silver heraldry, elite and imposing |
| `hu_inquisitore.png` | Inquisitore | Rara | Fantasy creature named "Inquisitore": medieval human, polished steel armor with blue and silver heraldry, elite and imposing |
| `hu_grifone.png` | Cavaliere del Grifone | Rara | Fantasy creature named "Cavaliere del Grifone": medieval human, polished steel armor with blue and silver heraldry, flying, wings spread, elite and imposing |
| `hu_maestro.png` | Maestro d'Armi | Rara | Fantasy creature named "Maestro d'Armi": medieval human, polished steel armor with blue and silver heraldry, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing |
| `hu_re.png` | Re Aldric il Giusto | Unica | Fantasy creature named "Re Aldric il Giusto": medieval human, polished steel armor with blue and silver heraldry, holding a large shield, heavily armored, legendary and majestic, epic scale |
| `hu_santa.png` | Santa Elyria | Unica | Fantasy creature named "Santa Elyria": medieval human, polished steel armor with blue and silver heraldry, legendary and majestic, epic scale |
| `hu_tok_fante.png` | Fante (pedina) | Comune | Fantasy creature named "Fante": medieval human, polished steel armor with blue and silver heraldry |
| `hu_tok_veterano.png` | Veterano (pedina) | Comune | Fantasy creature named "Veterano": medieval human, polished steel armor with blue and silver heraldry |
| `hu_tok_torretta.png` | Torretta (pedina) | Comune | Fantasy creature named "Torretta": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |

## Elfi

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `el_sentinella.png` | Sentinella Elfica | Comune | Fantasy creature named "Sentinella Elfica": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon |
| `el_lupo.png` | Lupo del Bosco | Comune | Fantasy creature named "Lupo del Bosco": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_druida.png` | Druido Novizio | Comune | Fantasy creature named "Druido Novizio": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, healer with glowing hands |
| `el_arciere.png` | Arciere Silvano | Comune | Fantasy creature named "Arciere Silvano": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon |
| `el_cinghiale.png` | Cinghiale Selvatico | Comune | Fantasy creature named "Cinghiale Selvatico": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, fast, mounted or running |
| `el_falco.png` | Falco Messaggero | Comune | Fantasy creature named "Falco Messaggero": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread |
| `el_arbusto.png` | Arbusto Vivente | Comune | Fantasy creature named "Arbusto Vivente": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura |
| `el_cacciatrice.png` | Cacciatrice | Comune | Fantasy creature named "Cacciatrice": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon |
| `el_cervo.png` | Cervo Bianco | Comune | Fantasy creature named "Cervo Bianco": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_orso.png` | Orso Bruno | Comune | Fantasy creature named "Orso Bruno": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_driade.png` | Driade | Normale | Fantasy creature named "Driade": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_ent.png` | Guardiano Ent | Normale | Fantasy creature named "Guardiano Ent": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura, watchful sentinel stance, heavily armored |
| `el_pantera.png` | Pantera d'Ombra | Normale | Fantasy creature named "Pantera d'Ombra": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, fast, mounted or running |
| `el_veggente.png` | Veggente della Luna | Normale | Fantasy creature named "Veggente della Luna": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon |
| `el_unicorno.png` | Unicorno | Normale | Fantasy creature named "Unicorno": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, healer with glowing hands |
| `el_custode.png` | Custode degli Spiriti | Normale | Fantasy creature named "Custode degli Spiriti": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_lunare.png` | Arciera Lunare | Rara | Fantasy creature named "Arciera Lunare": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, elite and imposing |
| `el_ancestrale.png` | Ent Ancestrale | Rara | Fantasy creature named "Ent Ancestrale": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura, elite and imposing |
| `el_bestie.png` | Signore delle Bestie | Rara | Fantasy creature named "Signore delle Bestie": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, elite and imposing |
| `el_danzatrice.png` | Danzatrice delle Lame | Rara | Fantasy creature named "Danzatrice delle Lame": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing |
| `el_regina.png` | Regina Sylvana | Unica | Fantasy creature named "Regina Sylvana": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, legendary and majestic, epic scale |
| `el_spirito.png` | Spirito Primordiale | Unica | Fantasy creature named "Spirito Primordiale": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread, legendary and majestic, epic scale |
| `el_tok_spirito.png` | Spiritello (pedina) | Comune | Fantasy creature named "Spiritello": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread |
| `el_tok_lupo.png` | Lupo (pedina) | Comune | Fantasy creature named "Lupo": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |

## Non-morti

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `un_scheletro.png` | Scheletro | Comune | Fantasy creature named "Scheletro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave |
| `un_ratto.png` | Ratto della Peste | Comune | Fantasy creature named "Ratto della Peste": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, poisonous, dripping green venom |
| `un_corvo.png` | Corvo Nero | Comune | Fantasy creature named "Corvo Nero": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread |
| `un_zombie.png` | Zombie | Comune | Fantasy creature named "Zombie": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |
| `un_pipistrello.png` | Pipistrello | Comune | Fantasy creature named "Pipistrello": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread |
| `un_cadavere.png` | Cadavere Esplosivo | Comune | Fantasy creature named "Cadavere Esplosivo": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |
| `un_ghoul.png` | Ghoul Affamato | Comune | Fantasy creature named "Ghoul Affamato": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura |
| `un_arciere.png` | Arciere d'Osso | Comune | Fantasy creature named "Arciere d'Osso": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon |
| `un_spettro.png` | Spettro | Comune | Fantasy creature named "Spettro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread |
| `un_mummia.png` | Mummia | Comune | Fantasy creature named "Mummia": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave, heavily armored |
| `un_negromante.png` | Negromante | Normale | Fantasy creature named "Negromante": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |
| `un_strega.png` | Strega delle Ossa | Normale | Fantasy creature named "Strega delle Ossa": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon, poisonous, dripping green venom |
| `un_cavaliere.png` | Cavaliere della Morte | Normale | Fantasy creature named "Cavaliere della Morte": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, watchful sentinel stance |
| `un_banshee.png` | Banshee | Normale | Fantasy creature named "Banshee": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread |
| `un_abominio.png` | Abominio | Normale | Fantasy creature named "Abominio": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave |
| `un_vampiro.png` | Vampiro Novizio | Normale | Fantasy creature named "Vampiro Novizio": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura |
| `un_lich.png` | Lich | Rara | Fantasy creature named "Lich": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon, elite and imposing |
| `un_conte.png` | Conte Vampiro | Rara | Fantasy creature named "Conte Vampiro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, flying, wings spread, elite and imposing |
| `un_drago.png` | Drago d'Osso | Rara | Fantasy creature named "Drago d'Osso": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread, risen from the grave, elite and imposing |
| `un_mietitore.png` | Mietitore | Rara | Fantasy creature named "Mietitore": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, poisonous, dripping green venom, elite and imposing |
| `un_morghul.png` | Lord Mor'ghul | Unica | Fantasy creature named "Lord Mor'ghul": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, risen from the grave, legendary and majestic, epic scale |
| `un_regina.png` | Regina delle Anime | Unica | Fantasy creature named "Regina delle Anime": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, legendary and majestic, epic scale |
| `un_tok_scheletro.png` | Scheletro (pedina) | Comune | Fantasy creature named "Scheletro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |

## Goblin

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `go_razziatore.png` | Goblin Razziatore | Comune | Fantasy creature named "Goblin Razziatore": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running |
| `go_fionda.png` | Fiondatore | Comune | Fantasy creature named "Fiondatore": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon |
| `go_bombarolo.png` | Bombarolo | Comune | Fantasy creature named "Bombarolo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_cavalcalupi.png` | Cavalcalupi | Comune | Fantasy creature named "Cavalcalupi": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running |
| `go_scavatore.png` | Scavatore | Comune | Fantasy creature named "Scavatore": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_ladro.png` | Ladro Goblin | Comune | Fantasy creature named "Ladro Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_scudato.png` | Goblin Scudato | Comune | Fantasy creature named "Goblin Scudato": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, holding a large shield, heavily armored |
| `go_lanciere.png` | Lanciere Tozzo | Comune | Fantasy creature named "Lanciere Tozzo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, watchful sentinel stance |
| `go_sciamano.png` | Sciamano Verde | Comune | Fantasy creature named "Sciamano Verde": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, healer with glowing hands |
| `go_troll.png` | Troll di Fogna | Comune | Fantasy creature named "Troll di Fogna": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, regenerating, living bark or glowing green aura |
| `go_ingegnere.png` | Ingegnere Pazzo | Normale | Fantasy creature named "Ingegnere Pazzo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_catapulta.png` | Catapulta Goblin | Normale | Fantasy creature named "Catapulta Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon |
| `go_berserker.png` | Berserker Goblin | Normale | Fantasy creature named "Berserker Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, berserker, two weapons, aggressive pose, heroic champion pose |
| `go_capobanda.png` | Capobanda | Normale | Fantasy creature named "Capobanda": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_dirigibile.png` | Dirigibile | Normale | Fantasy creature named "Dirigibile": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, flying, wings spread |
| `go_alchimista.png` | Alchimista | Normale | Fantasy creature named "Alchimista": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_ogre.png` | Ogre Mercenario | Rara | Fantasy creature named "Ogre Mercenario": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, elite and imposing |
| `go_razzo.png` | Goblin a Razzo | Rara | Fantasy creature named "Goblin a Razzo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running, flying, wings spread, elite and imposing |
| `go_assedio.png` | Macchina d'Assedio | Rara | Fantasy creature named "Macchina d'Assedio": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon, elite and imposing |
| `go_gransciamano.png` | Gran Sciamano | Rara | Fantasy creature named "Gran Sciamano": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, elite and imposing |
| `go_grizzak.png` | Re Grizzak | Unica | Fantasy creature named "Re Grizzak": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, legendary and majestic, epic scale |
| `go_gigante.png` | Gigante Meccanico | Unica | Fantasy creature named "Gigante Meccanico": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, legendary and majestic, epic scale |
| `go_tok_goblin.png` | Goblin (pedina) | Comune | Fantasy creature named "Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |

## Draghi

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `dr_uovo.png` | Uovo di Drago | Comune | Fantasy creature named "Uovo di Drago": dragon or draconic being, red-orange scales, glowing embers and smoke, stationary guardian, heavy and sturdy |
| `dr_coboldo.png` | Coboldo | Comune | Fantasy creature named "Coboldo": dragon or draconic being, red-orange scales, glowing embers and smoke, fast, mounted or running |
| `dr_salamandra.png` | Salamandra | Comune | Fantasy creature named "Salamandra": dragon or draconic being, red-orange scales, glowing embers and smoke |
| `dr_draghetto.png` | Draghetto | Comune | Fantasy creature named "Draghetto": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_viverna.png` | Viverna | Comune | Fantasy creature named "Viverna": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_custode.png` | Custode del Nido | Comune | Fantasy creature named "Custode del Nido": dragon or draconic being, red-orange scales, glowing embers and smoke, heavily armored |
| `dr_serpe.png` | Serpe di Fuoco | Comune | Fantasy creature named "Serpe di Fuoco": dragon or draconic being, red-orange scales, glowing embers and smoke, poisonous, dripping green venom |
| `dr_cavaliere.png` | Cavaliere Draconico | Comune | Fantasy creature named "Cavaliere Draconico": dragon or draconic being, red-orange scales, glowing embers and smoke, watchful sentinel stance |
| `dr_drake.png` | Drake di Lava | Comune | Fantasy creature named "Drake di Lava": dragon or draconic being, red-orange scales, glowing embers and smoke |
| `dr_corazzata.png` | Lucertola Corazzata | Comune | Fantasy creature named "Lucertola Corazzata": dragon or draconic being, red-orange scales, glowing embers and smoke, heavily armored |
| `dr_soffiafuoco.png` | Drago Soffiafuoco | Normale | Fantasy creature named "Drago Soffiafuoco": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_vivernareale.png` | Viverna Reale | Normale | Fantasy creature named "Viverna Reale": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, fast, mounted or running |
| `dr_sacerdote.png` | Sacerdote del Drago | Normale | Fantasy creature named "Sacerdote del Drago": dragon or draconic being, red-orange scales, glowing embers and smoke, healer with glowing hands |
| `dr_guardiano.png` | Guardiano di Scaglie | Normale | Fantasy creature named "Guardiano di Scaglie": dragon or draconic being, red-orange scales, glowing embers and smoke, holding a large shield, heavily armored |
| `dr_cacciatore.png` | Cacciatore di Draghi | Normale | Fantasy creature named "Cacciatore di Draghi": dragon or draconic being, red-orange scales, glowing embers and smoke, ranged attacker holding a bow or ranged weapon |
| `dr_fenice.png` | Fenice | Normale | Fantasy creature named "Fenice": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_rosso.png` | Drago Rosso | Rara | Fantasy creature named "Drago Rosso": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, elite and imposing |
| `dr_ghiaccio.png` | Drago di Ghiaccio | Rara | Fantasy creature named "Drago di Ghiaccio": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, elite and imposing |
| `dr_idra.png` | Idra | Rara | Fantasy creature named "Idra": dragon or draconic being, red-orange scales, glowing embers and smoke, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing |
| `dr_nero.png` | Drago Nero | Rara | Fantasy creature named "Drago Nero": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, vampiric, red blood aura, elite and imposing |
| `dr_ignivar.png` | Ignivar il Primo Drago | Unica | Fantasy creature named "Ignivar il Primo Drago": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, legendary and majestic, epic scale |
| `dr_madre.png` | Madre dei Draghi | Unica | Fantasy creature named "Madre dei Draghi": dragon or draconic being, red-orange scales, glowing embers and smoke, legendary and majestic, epic scale |
| `dr_tok_draghetto.png` | Draghetto (pedina) | Comune | Fantasy creature named "Draghetto": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_tok_fenice.png` | Fenice Rinata (pedina) | Comune | Fantasy creature named "Fenice Rinata": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_tok_antico.png` | Drago Antico (pedina) | Comune | Fantasy creature named "Drago Antico": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |

## Angeli

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `an_cherubino.png` | Cherubino | Comune | Fantasy creature named "Cherubino": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread |
| `an_recluta.png` | Recluta Celeste | Comune | Fantasy creature named "Recluta Celeste": celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield |
| `an_novizia.png` | Novizia della Luce | Comune | Fantasy creature named "Novizia della Luce": celestial angelic being, white and gold armor, feathered wings, holy light, healer with glowing hands |
| `an_colomba.png` | Colomba della Pace | Comune | Fantasy creature named "Colomba della Pace": celestial angelic being, white and gold armor, feathered wings, holy light |
| `an_lanciere.png` | Lanciere Celeste | Comune | Fantasy creature named "Lanciere Celeste": celestial angelic being, white and gold armor, feathered wings, holy light, watchful sentinel stance |
| `an_arciere.png` | Arciere Solare | Comune | Fantasy creature named "Arciere Solare": celestial angelic being, white and gold armor, feathered wings, holy light, ranged attacker holding a bow or ranged weapon |
| `an_pegaso.png` | Pegaso | Comune | Fantasy creature named "Pegaso": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, fast, mounted or running |
| `an_guardiano.png` | Guardiano del Cancello | Comune | Fantasy creature named "Guardiano del Cancello": celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield, watchful sentinel stance |
| `an_spada.png` | Spada Divina | Comune | Fantasy creature named "Spada Divina": celestial angelic being, white and gold armor, feathered wings, holy light |
| `an_monaco.png` | Monaco Guerriero | Comune | Fantasy creature named "Monaco Guerriero": celestial angelic being, white and gold armor, feathered wings, holy light, heavily armored |
| `an_valchiria.png` | Valchiria | Normale | Fantasy creature named "Valchiria": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, holding a large shield |
| `an_angelo.png` | Angelo Custode | Normale | Fantasy creature named "Angelo Custode": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, healer with glowing hands |
| `an_paladino.png` | Paladino Celeste | Normale | Fantasy creature named "Paladino Celeste": celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield, watchful sentinel stance |
| `an_giudice.png` | Giudice Alato | Normale | Fantasy creature named "Giudice Alato": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread |
| `an_custode.png` | Custode della Fiamma | Normale | Fantasy creature named "Custode della Fiamma": celestial angelic being, white and gold armor, feathered wings, holy light |
| `an_coro.png` | Coro Celeste | Normale | Fantasy creature named "Coro Celeste": celestial angelic being, white and gold armor, feathered wings, holy light |
| `an_arcangelo.png` | Arcangelo | Rara | Fantasy creature named "Arcangelo": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, holding a large shield, elite and imposing |
| `an_serafino.png` | Serafino | Rara | Fantasy creature named "Serafino": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, elite and imposing |
| `an_vendicatore.png` | Vendicatore | Rara | Fantasy creature named "Vendicatore": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing |
| `an_oracolo.png` | Oracolo | Rara | Fantasy creature named "Oracolo": celestial angelic being, white and gold armor, feathered wings, holy light, healer with glowing hands, elite and imposing |
| `an_seraphiel.png` | Seraphiel la Radiosa | Unica | Fantasy creature named "Seraphiel la Radiosa": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, legendary and majestic, epic scale |
| `an_alba.png` | Spada dell'Alba | Unica | Fantasy creature named "Spada dell'Alba": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, berserker, two weapons, aggressive pose, legendary and majestic, epic scale |

