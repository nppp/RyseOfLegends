# Ryse of Legends: prompt per tutte le carte (Gemini)

**Come funziona.** Ogni prompt chiede a Gemini **una sola immagine con 9 carte in griglia 3×3**.
In tutto sono **18 immagini** invece di 142: le salvi tutte e poi le taglio io automaticamente.
Le singole carte vengono ritagliate, ridimensionate a **384×512 px** (JPEG, circa 40 KB l'una) e messe in `assets/cards/` con il nome giusto.

**Come salvarle.**
1. Incolla un prompt alla volta in Gemini (scegli il modello di immagini "Nano Banana").
2. Scarica l'immagine con la freccia di download e rinominala come indicato (`tavola-01.png`, `tavola-02.png` …).
   Anche se Gemini la chiama in un altro modo, basta che il numero sia giusto.
3. Se una tavola non rispetta la griglia (celle storte, testo, personaggi che escono dalla cella), scrivi a Gemini:
   *"Redo it: exact 3x3 grid, equal cells, thin black lines, no text."*
4. Alla fine mandami tutte le tavole insieme (anche in un file ZIP).

---

## tavola-01 — Umani (9 carte)

Salva come `tavola-01.png`. Carte: `hu_recluta`, `hu_arciere`, `hu_fante`, `hu_scudiero`, `hu_balestriere`, `hu_guardia`, `hu_frate`, `hu_mercenario`, `hu_cavaliere`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Recluta" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry
2. top-center: "Arciere del Villaggio" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon
3. top-right: "Fante con Lancia" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, watchful sentinel stance, defensive fighting stance ready to riposte
4. middle-left: "Scudiero" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, holding a large shield, heavily armored
5. center: "Balestriere" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon, armor-piercing weapon
6. middle-right: "Guardia Cittadina" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, watchful sentinel stance, defensive fighting stance ready to riposte, heavily armored
7. bottom-left: "Frate Guaritore" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, healer with glowing hands
8. bottom-center: "Mercenario" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, fast, mounted or running, charging mount, lance forward
9. bottom-right: "Cavaliere" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, charging mount, lance forward
```

## tavola-02 — Umani (9 carte)

Salva come `tavola-02.png`. Carte: `hu_catapulta`, `hu_capitano`, `hu_paladino`, `hu_esploratore`, `hu_sacerdotessa`, `hu_cavalleria`, `hu_ingegnere`, `hu_generale`, `hu_inquisitore`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Catapulta" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon, wielding a huge two-handed weapon in a wide sweeping slash
2. top-center: "Capitano della Guardia" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, defensive fighting stance ready to riposte
3. top-right: "Paladino" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, holding a large shield, self-sacrificing protector with a tower shield, heavily armored
4. middle-left: "Esploratore Reale" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon
5. center: "Sacerdotessa" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, healer with glowing hands
6. middle-right: "Cavalleria Pesante" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, fast, mounted or running, charging mount, lance forward
7. bottom-left: "Ingegnere" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry
8. bottom-center: "Generale Valerius" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, defensive fighting stance ready to riposte, elite and imposing
9. bottom-right: "Inquisitore" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, massive war hammer, elite and imposing
```

## tavola-03 — Umani (7 carte)

Salva come `tavola-03.png`. Carte: `hu_grifone`, `hu_maestro`, `hu_re`, `hu_santa`, `hu_tok_fante`, `hu_tok_veterano`, `hu_tok_torretta`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Cavaliere del Grifone" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, flying, wings spread, charging mount, lance forward, elite and imposing
2. top-center: "Maestro d'Armi" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, berserker, two weapons, aggressive pose, wielding a huge two-handed weapon in a wide sweeping slash, heroic champion pose, elite and imposing
3. top-right: "Re Aldric il Giusto" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, holding a large shield, self-sacrificing protector with a tower shield, defensive fighting stance ready to riposte, heavily armored, legendary and majestic, epic scale
4. middle-left: "Santa Elyria" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, legendary and majestic, epic scale
5. center: "Fante" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry
6. middle-right: "Veterano" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry
7. bottom-left: "Torretta" (Italian name), from the Umani faction: medieval human, polished steel armor with blue and silver heraldry, ranged attacker holding a bow or ranged weapon
8. bottom-center: EMPTY
9. bottom-right: EMPTY
```

## tavola-04 — Elfi (9 carte)

Salva come `tavola-04.png`. Carte: `el_sentinella`, `el_lupo`, `el_druida`, `el_arciere`, `el_cinghiale`, `el_falco`, `el_arbusto`, `el_cacciatrice`, `el_cervo`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Sentinella Elfica" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon
2. top-center: "Lupo del Bosco" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, furious, veins glowing
3. top-right: "Druido Novizio" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, healer with glowing hands
4. middle-left: "Arciere Silvano" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, armor-piercing weapon
5. center: "Cinghiale Selvatico" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, fast, mounted or running, charging mount, lance forward
6. middle-right: "Falco Messaggero" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread
7. bottom-left: "Arbusto Vivente" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura
8. bottom-center: "Cacciatrice" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, armor-piercing weapon
9. bottom-right: "Cervo Bianco" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight
```

## tavola-05 — Elfi (9 carte)

Salva come `tavola-05.png`. Carte: `el_orso`, `el_driade`, `el_ent`, `el_pantera`, `el_veggente`, `el_unicorno`, `el_custode`, `el_lunare`, `el_ancestrale`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Orso Bruno" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight
2. top-center: "Driade" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight
3. top-right: "Guardiano Ent" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, watchful sentinel stance, regenerating, living bark or glowing green aura, heavily armored
4. middle-left: "Pantera d'Ombra" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, fast, mounted or running, charging mount, lance forward
5. center: "Veggente della Luna" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, casting a withering curse
6. middle-right: "Unicorno" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, healer with glowing hands, charging mount, lance forward
7. bottom-left: "Custode degli Spiriti" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight
8. bottom-center: "Arciera Lunare" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, ranged attacker holding a bow or ranged weapon, armor-piercing weapon, elite and imposing
9. bottom-right: "Ent Ancestrale" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, regenerating, living bark or glowing green aura, heavily armored, elite and imposing
```

## tavola-06 — Elfi (6 carte)

Salva come `tavola-06.png`. Carte: `el_bestie`, `el_danzatrice`, `el_regina`, `el_spirito`, `el_tok_spirito`, `el_tok_lupo`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Signore delle Bestie" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, elite and imposing
2. top-center: "Danzatrice delle Lame" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing
3. top-right: "Regina Sylvana" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, legendary and majestic, epic scale
4. middle-left: "Spirito Primordiale" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread, legendary and majestic, epic scale
5. center: "Spiritello" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight, flying, wings spread
6. middle-right: "Lupo" (Italian name), from the Elfi faction: forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight
7. bottom-left: EMPTY
8. bottom-center: EMPTY
9. bottom-right: EMPTY
```

## tavola-07 — Non-morti (9 carte)

Salva come `tavola-07.png`. Carte: `un_scheletro`, `un_ratto`, `un_corvo`, `un_zombie`, `un_pipistrello`, `un_cadavere`, `un_ghoul`, `un_arciere`, `un_spettro`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Scheletro" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave
2. top-center: "Ratto della Peste" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, poisonous, dripping green venom
3. top-right: "Corvo Nero" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread
4. middle-left: "Zombie" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave
5. center: "Pipistrello" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread
6. middle-right: "Cadavere Esplosivo" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow
7. bottom-left: "Ghoul Affamato" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, risen from the grave, furious, veins glowing
8. bottom-center: "Arciere d'Osso" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon
9. bottom-right: "Spettro" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread
```

## tavola-08 — Non-morti (9 carte)

Salva come `tavola-08.png`. Carte: `un_mummia`, `un_negromante`, `un_strega`, `un_cavaliere`, `un_banshee`, `un_abominio`, `un_vampiro`, `un_lich`, `un_conte`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Mummia" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave, heavily armored
2. top-center: "Negromante" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow
3. top-right: "Strega delle Ossa" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon, poisonous, dripping green venom
4. middle-left: "Cavaliere della Morte" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, watchful sentinel stance
5. center: "Banshee" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread, casting a withering curse
6. middle-right: "Abominio" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, risen from the grave, wielding a huge two-handed weapon in a wide sweeping slash
7. bottom-left: "Vampiro Novizio" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura
8. bottom-center: "Lich" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, ranged attacker holding a bow or ranged weapon, stunning magic or heavy blunt weapon, casting a withering curse, elite and imposing
9. bottom-right: "Conte Vampiro" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, flying, wings spread, elite and imposing
```

## tavola-09 — Non-morti (5 carte)

Salva come `tavola-09.png`. Carte: `un_drago`, `un_mietitore`, `un_morghul`, `un_regina`, `un_tok_scheletro`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Drago d'Osso" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, flying, wings spread, risen from the grave, elite and imposing
2. top-center: "Mietitore" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, wielding a huge two-handed weapon in a wide sweeping slash, poisonous, dripping green venom, elite and imposing
3. top-right: "Lord Mor'ghul" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, vampiric, red blood aura, risen from the grave, legendary and majestic, epic scale
4. middle-left: "Regina delle Anime" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow, legendary and majestic, epic scale
5. center: "Scheletro" (Italian name), from the Non-morti faction: undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow
6. middle-right: EMPTY
7. bottom-left: EMPTY
8. bottom-center: EMPTY
9. bottom-right: EMPTY
```

## tavola-10 — Goblin (9 carte)

Salva come `tavola-10.png`. Carte: `go_razziatore`, `go_fionda`, `go_bombarolo`, `go_cavalcalupi`, `go_scavatore`, `go_ladro`, `go_scudato`, `go_lanciere`, `go_sciamano`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Goblin Razziatore" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running
2. top-center: "Fiondatore" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon
3. top-right: "Bombarolo" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, furious, veins glowing
4. middle-left: "Cavalcalupi" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running, charging mount, lance forward
5. center: "Scavatore" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes
6. middle-right: "Ladro Goblin" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes
7. bottom-left: "Goblin Scudato" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, holding a large shield, heavily armored
8. bottom-center: "Lanciere Tozzo" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, watchful sentinel stance, defensive fighting stance ready to riposte
9. bottom-right: "Sciamano Verde" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, healer with glowing hands
```

## tavola-11 — Goblin (9 carte)

Salva come `tavola-11.png`. Carte: `go_troll`, `go_ingegnere`, `go_catapulta`, `go_berserker`, `go_capobanda`, `go_dirigibile`, `go_alchimista`, `go_ogre`, `go_razzo`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Troll di Fogna" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, regenerating, living bark or glowing green aura
2. top-center: "Ingegnere Pazzo" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, casting a withering curse
3. top-right: "Catapulta Goblin" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon, wielding a huge two-handed weapon in a wide sweeping slash
4. middle-left: "Berserker Goblin" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, berserker, two weapons, aggressive pose, furious, veins glowing
5. center: "Capobanda" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes
6. middle-right: "Dirigibile" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, flying, wings spread
7. bottom-left: "Alchimista" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, poisonous, dripping green venom
8. bottom-center: "Ogre Mercenario" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, wielding a huge two-handed weapon in a wide sweeping slash, elite and imposing
9. bottom-right: "Goblin a Razzo" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, fast, mounted or running, flying, wings spread, charging mount, lance forward, elite and imposing
```

## tavola-12 — Goblin (5 carte)

Salva come `tavola-12.png`. Carte: `go_assedio`, `go_gransciamano`, `go_grizzak`, `go_gigante`, `go_tok_goblin`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Macchina d'Assedio" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, ranged attacker holding a bow or ranged weapon, massive war hammer, wielding a huge two-handed weapon in a wide sweeping slash, elite and imposing
2. top-center: "Gran Sciamano" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, elite and imposing
3. top-right: "Re Grizzak" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, legendary and majestic, epic scale
4. middle-left: "Gigante Meccanico" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes, wielding a huge two-handed weapon in a wide sweeping slash, heavily armored, legendary and majestic, epic scale
5. center: "Goblin" (Italian name), from the Goblin faction: green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes
6. middle-right: EMPTY
7. bottom-left: EMPTY
8. bottom-center: EMPTY
9. bottom-right: EMPTY
```

## tavola-13 — Draghi (9 carte)

Salva come `tavola-13.png`. Carte: `dr_uovo`, `dr_coboldo`, `dr_salamandra`, `dr_draghetto`, `dr_viverna`, `dr_custode`, `dr_serpe`, `dr_cavaliere`, `dr_drake`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Uovo di Drago" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, stationary guardian, heavy and sturdy
2. top-center: "Coboldo" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, fast, mounted or running
3. top-right: "Salamandra" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, furious, veins glowing
4. middle-left: "Draghetto" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread
5. center: "Viverna" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, poisonous, dripping green venom
6. middle-right: "Custode del Nido" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, defensive fighting stance ready to riposte, heavily armored
7. bottom-left: "Serpe di Fuoco" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, poisonous, dripping green venom
8. bottom-center: "Cavaliere Draconico" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, watchful sentinel stance, charging mount, lance forward
9. bottom-right: "Drake di Lava" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, furious, veins glowing
```

## tavola-14 — Draghi (9 carte)

Salva come `tavola-14.png`. Carte: `dr_corazzata`, `dr_soffiafuoco`, `dr_vivernareale`, `dr_sacerdote`, `dr_guardiano`, `dr_cacciatore`, `dr_fenice`, `dr_rosso`, `dr_ghiaccio`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Lucertola Corazzata" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, heavily armored
2. top-center: "Drago Soffiafuoco" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, armor-piercing weapon
3. top-right: "Viverna Reale" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, fast, mounted or running
4. middle-left: "Sacerdote del Drago" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, healer with glowing hands
5. center: "Guardiano di Scaglie" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, holding a large shield, self-sacrificing protector with a tower shield, heavily armored
6. middle-right: "Cacciatore di Draghi" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, ranged attacker holding a bow or ranged weapon, massive war hammer
7. bottom-left: "Fenice" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread
8. bottom-center: "Drago Rosso" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, wielding a huge two-handed weapon in a wide sweeping slash, elite and imposing
9. bottom-right: "Drago di Ghiaccio" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, stunning magic or heavy blunt weapon, elite and imposing
```

## tavola-15 — Draghi (7 carte)

Salva come `tavola-15.png`. Carte: `dr_idra`, `dr_nero`, `dr_ignivar`, `dr_madre`, `dr_tok_draghetto`, `dr_tok_fenice`, `dr_tok_antico`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Idra" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, berserker, two weapons, aggressive pose, wielding a huge two-handed weapon in a wide sweeping slash, furious, veins glowing, elite and imposing
2. top-center: "Drago Nero" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, vampiric, red blood aura, armor-piercing weapon, elite and imposing
3. top-right: "Ignivar il Primo Drago" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread, wielding a huge two-handed weapon in a wide sweeping slash, armor-piercing weapon, legendary and majestic, epic scale
4. middle-left: "Madre dei Draghi" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, heavily armored, legendary and majestic, epic scale
5. center: "Draghetto" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread
6. middle-right: "Fenice Rinata" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread
7. bottom-left: "Drago Antico" (Italian name), from the Draghi faction: dragon or draconic being, red-orange scales, glowing embers and smoke, flying, wings spread
8. bottom-center: EMPTY
9. bottom-right: EMPTY
```

## tavola-16 — Angeli (9 carte)

Salva come `tavola-16.png`. Carte: `an_cherubino`, `an_recluta`, `an_novizia`, `an_colomba`, `an_lanciere`, `an_arciere`, `an_pegaso`, `an_guardiano`, `an_spada`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Cherubino" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread
2. top-center: "Recluta Celeste" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield
3. top-right: "Novizia della Luce" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, healer with glowing hands
4. middle-left: "Colomba della Pace" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light
5. center: "Lanciere Celeste" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, watchful sentinel stance, defensive fighting stance ready to riposte
6. middle-right: "Arciere Solare" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, ranged attacker holding a bow or ranged weapon, armor-piercing weapon
7. bottom-left: "Pegaso" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, fast, mounted or running, charging mount, lance forward
8. bottom-center: "Guardiano del Cancello" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield, watchful sentinel stance, self-sacrificing protector with a tower shield
9. bottom-right: "Spada Divina" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, massive war hammer
```

## tavola-17 — Angeli (9 carte)

Salva come `tavola-17.png`. Carte: `an_monaco`, `an_valchiria`, `an_angelo`, `an_paladino`, `an_giudice`, `an_custode`, `an_coro`, `an_arcangelo`, `an_serafino`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Monaco Guerriero" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, defensive fighting stance ready to riposte, heavily armored
2. top-center: "Valchiria" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, holding a large shield, charging mount, lance forward
3. top-right: "Angelo Custode" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, healer with glowing hands
4. middle-left: "Paladino Celeste" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, holding a large shield, watchful sentinel stance, self-sacrificing protector with a tower shield
5. center: "Giudice Alato" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, massive war hammer
6. middle-right: "Custode della Fiamma" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light
7. bottom-left: "Coro Celeste" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light
8. bottom-center: "Arcangelo" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, holding a large shield, defensive fighting stance ready to riposte, elite and imposing
9. bottom-right: "Serafino" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, elite and imposing
```

## tavola-18 — Angeli (4 carte)

Salva come `tavola-18.png`. Carte: `an_vendicatore`, `an_oracolo`, `an_seraphiel`, `an_alba`

```
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.

CELLS (read left to right, top to bottom):
1. top-left: "Vendicatore" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, berserker, two weapons, aggressive pose, heroic champion pose, elite and imposing
2. top-center: "Oracolo" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, healer with glowing hands, elite and imposing
3. top-right: "Seraphiel la Radiosa" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, self-sacrificing protector with a tower shield, legendary and majestic, epic scale
4. middle-left: "Spada dell'Alba" (Italian name), from the Angeli faction: celestial angelic being, white and gold armor, feathered wings, holy light, flying, wings spread, berserker, two weapons, aggressive pose, heroic champion pose, legendary and majestic, epic scale
5. center: EMPTY
6. middle-right: EMPTY
7. bottom-left: EMPTY
8. bottom-center: EMPTY
9. bottom-right: EMPTY
```

