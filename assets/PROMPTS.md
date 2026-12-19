# Prompt per le illustrazioni di Ryse of Legends

Il gioco usa da solo le immagini che metti nella cartella `assets`, se hanno il nome giusto:

| Cartella | Contenuto | Nome del file |
|---|---|---|
| `assets/cards/` | illustrazione della carta (verticale, 3:4) | `<id>.png` (anche .jpg o .webp) |
| `assets/units/` | avatar sul campo di battaglia (figura intera, **sfondo trasparente**) | `<id>.png` |
| `assets/heroes/` | ritratto dell'eroe (quadrato) | `<fazione>.png` |
| `assets/maps/` | sfondi: casa (`forest`, 16:9), mappe della campagna (`m0`, `m1`, `m2`, 3:2), campi di battaglia (`battle-m0`, `battle-m1`, `battle-m2`, `battle-training`, 16:9) | `<nome>.png` |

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

## Sfondi e mappe (assets/maps)

| File | Formato | Prompt |
|---|---|---|
| `forest.png` | 16:9 | Isometric bird's-eye view of a fantasy forest base camp, as the home screen of a fantasy card game. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. Layout (percent of width / height): a huge ancient tree with a wooden treehouse camp, platforms and a rope ladder at upper-left (18% / 30%); a wooden palisade fort with four watchtowers, a central keep with a red roof and a banner at center-left (35% / 52%); a river flowing diagonally from the top-right corner to the bottom-left corner, with a wooden dock and a small sailing merchant boat with crates at bottom-center (52% / 72%) and a wooden bridge crossing the river at about (63% / 53%); a fenced sandy training ground with straw dummies and archery targets at upper-right (76% / 32%); a stone archway gate with a red banner and a road leaving the map at bottom-right (92% / 80%). Dirt paths connect all these places. Dense lush green forest, mossy rocks, flowers, warm afternoon sunlight, light mist. |
| `m0.png` | 3:2 | Top-down painted fantasy region map for a campaign screen: a temperate island region surrounded by sea: green meadows, forests, a lake, a dark swamp, snowy mountains in the north-east and a volcano. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. A winding dirt road connects ten landmark places in this order (percent of width / height): Il Sentiero dei Rovi (12% / 81%), Il Ponte Spezzato (23% / 67%), Il Cimitero Antico (19% / 45%), Il Bosco Sussurrante (33% / 30%), Le Rovine del Tempio (47% / 42%), La Palude Nera (56% / 64%), Il Passo dei Venti (69% / 78%), La Torre dell'Eremita (76% / 53%), La Caverna Fumante (70% / 30%), La Fortezza di Ossa (87% / 17%). Each place is drawn as a small detailed landmark on the map (village, ruins, tower, cave, castle...), but with no text or labels. |
| `m1.png` | 3:2 | Top-down painted fantasy region map for a campaign screen: "Le Isole Cineree": a volcanic archipelago of black rock and ash, lava rivers, smoking craters, burned forests, rope bridges between islands, a dark obsidian fortress. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. A winding dirt road connects ten landmark places in this order (percent of width / height): Approdo di Cenere (10% / 82%), Ponte di Corda (22% / 68%), Foresta Bruciata (18% / 48%), Cratere Fumante (32% / 32%), Villaggio dei Fabbri (46% / 44%), Fiume di Lava (55% / 62%), Grotta di Ossidiana (68% / 76%), Isola dei Draghi (78% / 56%), Picco del Fuoco (70% / 30%), Fortezza Nera (88% / 16%). Each place is drawn as a small detailed landmark on the map (village, ruins, tower, cave, castle...), but with no text or labels. |
| `m2.png` | 3:2 | Top-down painted fantasy region map for a campaign screen: "Il Deserto di Vetro": a vast desert of golden dunes and shards of glass-like crystal, an oasis with palms, ancient ruins, canyons, a sandstorm on the horizon and a crystal palace. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. A winding dirt road connects ten landmark places in this order (percent of width / height): Carovana Perduta (8% / 78%), Oasi delle Palme (20% / 62%), Dune Cantanti (30% / 80%), Rovine Sepolte (38% / 55%), Canyon Rosso (50% / 70%), Lago di Sale (58% / 45%), Tempio del Sole (70% / 60%), Foresta di Cristallo (78% / 38%), Tempesta di Sabbia (66% / 22%), Palazzo di Vetro (88% / 14%). Each place is drawn as a small detailed landmark on the map (village, ruins, tower, cave, castle...), but with no text or labels. |
| `battle-m0.png` | 16:9 | Background for the battle screen of a fantasy card game, seen from a slightly elevated side view like Rise of Mythos: a sunny forest clearing: tall old trees and ferns at the top edge, a wide flat grassy meadow in the middle, a few tree stumps, mossy rocks and roots near the edges, soft god rays and light mist. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. The central horizontal band (from about 25% to 75% of the height) must be open, flat, evenly lit ground with no objects, so that a grid of cells and small characters can be drawn on top of it; decorative details only along the top, bottom and side edges. No grid lines drawn. |
| `battle-m1.png` | 16:9 | Background for the battle screen of a fantasy card game, seen from a slightly elevated side view like Rise of Mythos: a volcanic battlefield: black rocky ground with cracks of glowing lava at the edges, burned trees and smoking craters at the top edge, floating embers, warm red-orange light. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. The central horizontal band (from about 25% to 75% of the height) must be open, flat, evenly lit ground with no objects, so that a grid of cells and small characters can be drawn on top of it; decorative details only along the top, bottom and side edges. No grid lines drawn. |
| `battle-m2.png` | 16:9 | Background for the battle screen of a fantasy card game, seen from a slightly elevated side view like Rise of Mythos: a desert battlefield: flat hard-packed golden sand in the middle, glass-like crystal formations and broken ancient columns at the edges, dunes and a hazy sky at the top, bright midday light. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. The central horizontal band (from about 25% to 75% of the height) must be open, flat, evenly lit ground with no objects, so that a grid of cells and small characters can be drawn on top of it; decorative details only along the top, bottom and side edges. No grid lines drawn. |
| `battle-training.png` | 16:9 | Background for the battle screen of a fantasy card game, seen from a slightly elevated side view like Rise of Mythos: a fenced training yard in a forest camp: flat trampled dirt and grass in the middle, wooden fences, weapon racks, straw dummies and archery targets along the top and side edges. Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters. The central horizontal band (from about 25% to 75% of the height) must be open, flat, evenly lit ground with no objects, so that a grid of cells and small characters can be drawn on top of it; decorative details only along the top, bottom and side edges. No grid lines drawn. |

## Umani

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `hu_recluta.png` | Recluta | Comune | Fantasy creature named "Recluta": medieval human, polished steel armor with blue and silver heraldry |
| `hu_arciere.png` | Arciere del Villaggio | Comune | Fantasy creature named "Arciere del Villaggio": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |
| `hu_fante.png` | Fante con Lancia | Comune | Fantasy creature named "Fante con Lancia": medieval human, polished steel armor with blue and silver heraldry, watchful sentinel stance, defensive fighting stance ready to riposte |
| `hu_scudiero.png` | Scudiero | Comune | Fantasy creature named "Scudiero": medieval human, polished steel armor with blue and silver heraldry, holding a large shield, heavily armored |
| `hu_balestriere.png` | Balestriere | Comune | Fantasy creature named "Balestriere": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon, armor-piercing weapon |
| `hu_guardia.png` | Guardia Cittadina | Comune | Fantasy creature named "Guardia Cittadina": medieval human, polished steel armor with blue and silver heraldry, watchful sentinel stance, defensive fighting stance ready to riposte, heavily armored |
| `hu_frate.png` | Frate Guaritore | Comune | Fantasy creature named "Frate Guaritore": medieval human, polished steel armor with blue and silver heraldry, healer with glowing hands |
| `hu_mercenario.png` | Mercenario | Comune | Fantasy creature named "Mercenario": medieval human, polished steel armor with blue and silver heraldry, fast, mounted or running, charging mount, lance forward |
| `hu_cavaliere.png` | Cavaliere | Comune | Fantasy creature named "Cavaliere": medieval human, polished steel armor with blue and silver heraldry, charging mount, lance forward |
| `hu_catapulta.png` | Catapulta | Comune | Fantasy creature named "Catapulta": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon, wielding a huge two-handed weapon in a wide sweeping slash |
| `hu_capitano.png` | Capitano della Guardia | Normale | Fantasy creature named "Capitano della Guardia": medieval human, polished steel armor with blue and silver heraldry, defensive fighting stance ready to riposte |
| `hu_paladino.png` | Paladino | Normale | Fantasy creature named "Paladino": medieval human, polished steel armor with blue and silver heraldry, holding a large shield, self-sacrificing protector with a tower shield, heavily armored |
| `hu_esploratore.png` | Esploratore Reale | Normale | Fantasy creature named "Esploratore Reale": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |
| `hu_sacerdotessa.png` | Sacerdotessa | Normale | Fantasy creature named "Sacerdotessa": medieval human, polished steel armor with blue and silver heraldry, healer with glowing hands |
| `hu_cavalleria.png` | Cavalleria Pesante | Normale | Fantasy creature named "Cavalleria Pesante": medieval human, polished steel armor with blue and silver heraldry, fast, mounted or running, charging mount, lance forward |
| `hu_ingegnere.png` | Ingegnere | Normale | Fantasy creature named "Ingegnere": medieval human, polished steel armor with blue and silver heraldry |
| `hu_generale.png` | Generale Valerius | Rara | Fantasy creature named "Generale Valerius": medieval human, polished steel armor with blue and silver heraldry, defensive fighting stance ready to riposte, elite and imposing |
| `hu_inquisitore.png` | Inquisitore | Rara | Fantasy creature named "Inquisitore": medieval human, polished steel armor with blue and silver heraldry, massive war hammer, elite and imposing |
| `hu_grifone.png` | Cavaliere del Grifone | Rara | Fantasy creature named "Cavaliere del Grifone": medieval human, polished steel armor with blue and silver heraldry, flying, wings spread, charging mount, lance forward, elite and imposing |
| `hu_maestro.png` | Maestro d'Armi | Rara | Fantasy creature named "Maestro d'Armi": medieval human, polished steel armor with blue and silver heraldry, berserker, two weapons, aggressive pose, wielding a huge two-handed weapon in a wide sweeping slash, heroic champion pose, elite and imposing |
| `hu_re.png` | Re Aldric il Giusto | Unica | Fantasy creature named "Re Aldric il Giusto": medieval human, polished steel armor with blue and silver heraldry, holding a large shield, self-sacrificing protector with a tower shield, defensive fighting stance ready to riposte, heavily armored, legendary and majestic, epic scale |
| `hu_santa.png` | Santa Elyria | Unica | Fantasy creature named "Santa Elyria": medieval human, polished steel armor with blue and silver heraldry, legendary and majestic, epic scale |
| `hu_tok_fante.png` | Fante (pedina) | Comune | Fantasy creature named "Fante": medieval human, polished steel armor with blue and silver heraldry |
| `hu_tok_veterano.png` | Veterano (pedina) | Comune | Fantasy creature named "Veterano": medieval human, polished steel armor with blue and silver heraldry |
| `hu_tok_torretta.png` | Torretta (pedina) | Comune | Fantasy creature named "Torretta": medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon |

## Elfi

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `el_sentinella.png` | Sentinella Elfica | Comune | Fantasy creature named "Sentinella Elfica": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon |
| `el_lupo.png` | Lupo del Bosco | Comune | Fantasy creature named "Lupo del Bosco": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, furious, veins glowing |
| `el_druida.png` | Druido Novizio | Comune | Fantasy creature named "Druido Novizio": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, healer with glowing hands |
| `el_arciere.png` | Arciere Silvano | Comune | Fantasy creature named "Arciere Silvano": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, armor-piercing weapon |
| `el_cinghiale.png` | Cinghiale Selvatico | Comune | Fantasy creature named "Cinghiale Selvatico": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, fast, mounted or running, charging mount, lance forward |
| `el_falco.png` | Falco Messaggero | Comune | Fantasy creature named "Falco Messaggero": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread |
| `el_arbusto.png` | Arbusto Vivente | Comune | Fantasy creature named "Arbusto Vivente": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura |
| `el_cacciatrice.png` | Cacciatrice | Comune | Fantasy creature named "Cacciatrice": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, armor-piercing weapon |
| `el_cervo.png` | Cervo Bianco | Comune | Fantasy creature named "Cervo Bianco": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_orso.png` | Orso Bruno | Comune | Fantasy creature named "Orso Bruno": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_driade.png` | Driade | Normale | Fantasy creature named "Driade": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_ent.png` | Guardiano Ent | Normale | Fantasy creature named "Guardiano Ent": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, watchful sentinel stance, regenerating, living bark or glowing green aura, heavily armored |
| `el_pantera.png` | Pantera d'Ombra | Normale | Fantasy creature named "Pantera d'Ombra": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, fast, mounted or running, charging mount, lance forward |
| `el_veggente.png` | Veggente della Luna | Normale | Fantasy creature named "Veggente della Luna": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, casting a withering curse |
| `el_unicorno.png` | Unicorno | Normale | Fantasy creature named "Unicorno": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, healer with glowing hands, charging mount, lance forward |
| `el_custode.png` | Custode degli Spiriti | Normale | Fantasy creature named "Custode degli Spiriti": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight |
| `el_lunare.png` | Arciera Lunare | Rara | Fantasy creature named "Arciera Lunare": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, armor-piercing weapon, elite and imposing |
| `el_ancestrale.png` | Ent Ancestrale | Rara | Fantasy creature named "Ent Ancestrale": forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura, heavily armored, elite and imposing |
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
| `un_zombie.png` | Zombie | Comune | Fantasy creature named "Zombie": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave |
| `un_pipistrello.png` | Pipistrello | Comune | Fantasy creature named "Pipistrello": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread |
| `un_cadavere.png` | Cadavere Esplosivo | Comune | Fantasy creature named "Cadavere Esplosivo": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |
| `un_ghoul.png` | Ghoul Affamato | Comune | Fantasy creature named "Ghoul Affamato": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, risen from the grave, furious, veins glowing |
| `un_arciere.png` | Arciere d'Osso | Comune | Fantasy creature named "Arciere d'Osso": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon |
| `un_spettro.png` | Spettro | Comune | Fantasy creature named "Spettro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread |
| `un_mummia.png` | Mummia | Comune | Fantasy creature named "Mummia": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave, heavily armored |
| `un_negromante.png` | Negromante | Normale | Fantasy creature named "Negromante": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |
| `un_strega.png` | Strega delle Ossa | Normale | Fantasy creature named "Strega delle Ossa": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon, poisonous, dripping green venom |
| `un_cavaliere.png` | Cavaliere della Morte | Normale | Fantasy creature named "Cavaliere della Morte": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, watchful sentinel stance |
| `un_banshee.png` | Banshee | Normale | Fantasy creature named "Banshee": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread, casting a withering curse |
| `un_abominio.png` | Abominio | Normale | Fantasy creature named "Abominio": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave, wielding a huge two-handed weapon in a wide sweeping slash |
| `un_vampiro.png` | Vampiro Novizio | Normale | Fantasy creature named "Vampiro Novizio": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura |
| `un_lich.png` | Lich | Rara | Fantasy creature named "Lich": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon, stunning magic or heavy blunt weapon, casting a withering curse, elite and imposing |
| `un_conte.png` | Conte Vampiro | Rara | Fantasy creature named "Conte Vampiro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, flying, wings spread, elite and imposing |
| `un_drago.png` | Drago d'Osso | Rara | Fantasy creature named "Drago d'Osso": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread, risen from the grave, elite and imposing |
| `un_mietitore.png` | Mietitore | Rara | Fantasy creature named "Mietitore": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, wielding a huge two-handed weapon in a wide sweeping slash, poisonous, dripping green venom, elite and imposing |
| `un_morghul.png` | Lord Mor'ghul | Unica | Fantasy creature named "Lord Mor'ghul": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, risen from the grave, legendary and majestic, epic scale |
| `un_regina.png` | Regina delle Anime | Unica | Fantasy creature named "Regina delle Anime": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, legendary and majestic, epic scale |
| `un_tok_scheletro.png` | Scheletro (pedina) | Comune | Fantasy creature named "Scheletro": undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow |

## Goblin

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `go_razziatore.png` | Goblin Razziatore | Comune | Fantasy creature named "Goblin Razziatore": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running |
| `go_fionda.png` | Fiondatore | Comune | Fantasy creature named "Fiondatore": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon |
| `go_bombarolo.png` | Bombarolo | Comune | Fantasy creature named "Bombarolo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, furious, veins glowing |
| `go_cavalcalupi.png` | Cavalcalupi | Comune | Fantasy creature named "Cavalcalupi": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running, charging mount, lance forward |
| `go_scavatore.png` | Scavatore | Comune | Fantasy creature named "Scavatore": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_ladro.png` | Ladro Goblin | Comune | Fantasy creature named "Ladro Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_scudato.png` | Goblin Scudato | Comune | Fantasy creature named "Goblin Scudato": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, holding a large shield, heavily armored |
| `go_lanciere.png` | Lanciere Tozzo | Comune | Fantasy creature named "Lanciere Tozzo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, watchful sentinel stance, defensive fighting stance ready to riposte |
| `go_sciamano.png` | Sciamano Verde | Comune | Fantasy creature named "Sciamano Verde": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, healer with glowing hands |
| `go_troll.png` | Troll di Fogna | Comune | Fantasy creature named "Troll di Fogna": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, regenerating, living bark or glowing green aura |
| `go_ingegnere.png` | Ingegnere Pazzo | Normale | Fantasy creature named "Ingegnere Pazzo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, casting a withering curse |
| `go_catapulta.png` | Catapulta Goblin | Normale | Fantasy creature named "Catapulta Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon, wielding a huge two-handed weapon in a wide sweeping slash |
| `go_berserker.png` | Berserker Goblin | Normale | Fantasy creature named "Berserker Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, berserker, two weapons, aggressive pose, furious, veins glowing |
| `go_capobanda.png` | Capobanda | Normale | Fantasy creature named "Capobanda": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |
| `go_dirigibile.png` | Dirigibile | Normale | Fantasy creature named "Dirigibile": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, flying, wings spread |
| `go_alchimista.png` | Alchimista | Normale | Fantasy creature named "Alchimista": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, poisonous, dripping green venom |
| `go_ogre.png` | Ogre Mercenario | Rara | Fantasy creature named "Ogre Mercenario": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, wielding a huge two-handed weapon in a wide sweeping slash, elite and imposing |
| `go_razzo.png` | Goblin a Razzo | Rara | Fantasy creature named "Goblin a Razzo": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running, flying, wings spread, charging mount, lance forward, elite and imposing |
| `go_assedio.png` | Macchina d'Assedio | Rara | Fantasy creature named "Macchina d'Assedio": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon, massive war hammer, wielding a huge two-handed weapon in a wide sweeping slash, elite and imposing |
| `go_gransciamano.png` | Gran Sciamano | Rara | Fantasy creature named "Gran Sciamano": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, elite and imposing |
| `go_grizzak.png` | Re Grizzak | Unica | Fantasy creature named "Re Grizzak": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, legendary and majestic, epic scale |
| `go_gigante.png` | Gigante Meccanico | Unica | Fantasy creature named "Gigante Meccanico": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, wielding a huge two-handed weapon in a wide sweeping slash, heavily armored, legendary and majestic, epic scale |
| `go_tok_goblin.png` | Goblin (pedina) | Comune | Fantasy creature named "Goblin": green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes |

## Draghi

| File | Nome | Rarità | Prompt |
|---|---|---|---|
| `dr_uovo.png` | Uovo di Drago | Comune | Fantasy creature named "Uovo di Drago": dragon or draconic being, red-orange scales, glowing embers and smoke, stationary guardian, heavy and sturdy |
| `dr_coboldo.png` | Coboldo | Comune | Fantasy creature named "Coboldo": dragon or draconic being, red-orange scales, glowing embers and smoke, fast, mounted or running |
| `dr_salamandra.png` | Salamandra | Comune | Fantasy creature named "Salamandra": dragon or draconic being, red-orange scales, glowing embers and smoke, furious, veins glowing |
| `dr_draghetto.png` | Draghetto | Comune | Fantasy creature named "Draghetto": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_viverna.png` | Viverna | Comune | Fantasy creature named "Viverna": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, poisonous, dripping green venom |
| `dr_custode.png` | Custode del Nido | Comune | Fantasy creature named "Custode del Nido": dragon or draconic being, red-orange scales, glowing embers and smoke, defensive fighting stance ready to riposte, heavily armored |
| `dr_serpe.png` | Serpe di Fuoco | Comune | Fantasy creature named "Serpe di Fuoco": dragon or draconic being, red-orange scales, glowing embers and smoke, poisonous, dripping green venom |
| `dr_cavaliere.png` | Cavaliere Draconico | Comune | Fantasy creature named "Cavaliere Draconico": dragon or draconic being, red-orange scales, glowing embers and smoke, watchful sentinel stance, charging mount, lance forward |
| `dr_drake.png` | Drake di Lava | Comune | Fantasy creature named "Drake di Lava": dragon or draconic being, red-orange scales, glowing embers and smoke, furious, veins glowing |
| `dr_corazzata.png` | Lucertola Corazzata | Comune | Fantasy creature named "Lucertola Corazzata": dragon or draconic being, red-orange scales, glowing embers and smoke, heavily armored |
| `dr_soffiafuoco.png` | Drago Soffiafuoco | Normale | Fantasy creature named "Drago Soffiafuoco": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, armor-piercing weapon |
| `dr_vivernareale.png` | Viverna Reale | Normale | Fantasy creature named "Viverna Reale": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, fast, mounted or running |
| `dr_sacerdote.png` | Sacerdote del Drago | Normale | Fantasy creature named "Sacerdote del Drago": dragon or draconic being, red-orange scales, glowing embers and smoke, healer with glowing hands |
| `dr_guardiano.png` | Guardiano di Scaglie | Normale | Fantasy creature named "Guardiano di Scaglie": dragon or draconic being, red-orange scales, glowing embers and smoke, holding a large shield, self-sacrificing protector with a tower shield, heavily armored |
| `dr_cacciatore.png` | Cacciatore di Draghi | Normale | Fantasy creature named "Cacciatore di Draghi": dragon or draconic being, red-orange scales, glowing embers and smoke, ranged attacker holding a bow or ranged weapon, massive war hammer |
| `dr_fenice.png` | Fenice | Normale | Fantasy creature named "Fenice": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread |
| `dr_rosso.png` | Drago Rosso | Rara | Fantasy creature named "Drago Rosso": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, wielding a huge two-handed weapon in a wide sweeping slash, elite and imposing |
| `dr_ghiaccio.png` | Drago di Ghiaccio | Rara | Fantasy creature named "Drago di Ghiaccio": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, stunning magic or heavy blunt weapon, elite and imposing |
| `dr_idra.png` | Idra | Rara | Fantasy creature named "Idra": dragon or draconic being, red-orange scales, glowing embers and smoke, berserker, two weapons, aggressive pose, wielding a huge two-handed weapon in a wide sweeping slash, furious, veins glowing, elite and imposing |
| `dr_nero.png` | Drago Nero | Rara | Fantasy creature named "Drago Nero": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, vampiric, red blood aura, armor-piercing weapon, elite and imposing |
| `dr_ignivar.png` | Ignivar il Primo Drago | Unica | Fantasy creature named "Ignivar il Primo Drago": dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, wielding a huge two-handed weapon in a wide sweeping slash, armor-piercing weapon, legendary and majestic, epic scale |
| `dr_madre.png` | Madre dei Draghi | Unica | Fantasy creature named "Madre dei Draghi": dragon or draconic being, red-orange scales, glowing embers and smoke, heavily armored, legendary and majestic, epic scale |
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
| `an_lanciere.png` | Lanciere Celeste | Comune | Fantasy creature named "Lanciere Celeste": celestial angelic being, white and gold armor, feathered wings, holy light, watchful sentinel stance, defensive fighting stance ready to riposte |
| `an_arciere.png` | Arciere Solare | Comune | Fantasy creature named "Arciere Solare": celestial angelic being, white and gold armor, feathered wings, holy light, ranged attacker holding a bow or ranged weapon, armor-piercing weapon |
| `an_pegaso.png` | Pegaso | Comune | Fantasy creature named "Pegaso": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, fast, mounted or running, charging mount, lance forward |
| `an_guardiano.png` | Guardiano del Cancello | Comune | Fantasy creature named "Guardiano del Cancello": celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield, watchful sentinel stance, self-sacrificing protector with a tower shield |
| `an_spada.png` | Spada Divina | Comune | Fantasy creature named "Spada Divina": celestial angelic being, white and gold armor, feathered wings, holy light, massive war hammer |
| `an_monaco.png` | Monaco Guerriero | Comune | Fantasy creature named "Monaco Guerriero": celestial angelic being, white and gold armor, feathered wings, holy light, defensive fighting stance ready to riposte, heavily armored |
| `an_valchiria.png` | Valchiria | Normale | Fantasy creature named "Valchiria": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, holding a large shield, charging mount, lance forward |
| `an_angelo.png` | Angelo Custode | Normale | Fantasy creature named "Angelo Custode": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, healer with glowing hands |
| `an_paladino.png` | Paladino Celeste | Normale | Fantasy creature named "Paladino Celeste": celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield, watchful sentinel stance, self-sacrificing protector with a tower shield |
| `an_giudice.png` | Giudice Alato | Normale | Fantasy creature named "Giudice Alato": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, massive war hammer |
| `an_custode.png` | Custode della Fiamma | Normale | Fantasy creature named "Custode della Fiamma": celestial angelic being, white and gold armor, feathered wings, holy light |
| `an_coro.png` | Coro Celeste | Normale | Fantasy creature named "Coro Celeste": celestial angelic being, white and gold armor, feathered wings, holy light |
| `an_arcangelo.png` | Arcangelo | Rara | Fantasy creature named "Arcangelo": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, holding a large shield, defensive fighting stance ready to riposte, elite and imposing |
| `an_serafino.png` | Serafino | Rara | Fantasy creature named "Serafino": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, elite and imposing |
| `an_vendicatore.png` | Vendicatore | Rara | Fantasy creature named "Vendicatore": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing |
| `an_oracolo.png` | Oracolo | Rara | Fantasy creature named "Oracolo": celestial angelic being, white and gold armor, feathered wings, holy light, healer with glowing hands, elite and imposing |
| `an_seraphiel.png` | Seraphiel la Radiosa | Unica | Fantasy creature named "Seraphiel la Radiosa": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, self-sacrificing protector with a tower shield, legendary and majestic, epic scale |
| `an_alba.png` | Spada dell'Alba | Unica | Fantasy creature named "Spada dell'Alba": celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, berserker, two weapons, aggressive pose, heroic champion pose, legendary and majestic, epic scale |

