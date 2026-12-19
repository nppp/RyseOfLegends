# Ryse of Legends: 6 prompt per le carte delle razze + 1 prompt per gli eroi (Gemini)

Ogni razza ha **10 carte giocabili**: 4 comuni (cornice verde), 3 normali (cornice blu), 2 rare (cornice arancione) e 1 unica (cornice rossa con oro).
L'eroe della razza non gioca sul campo e ha un'immagine a parte, con tutti e 6 gli eroi insieme (ultimo prompt).

**Come usarli**
1. Incolla in Gemini un prompt alla volta (modello di immagini "Nano Banana").
2. Scarica l'immagine e chiamala come indicato: `razza-umani.png`, `razza-elfi.png` … `eroi.png`.
3. Se le carte non sono in griglia ordinata, se compare del testo o se due personaggi si somigliano troppo, rispondi:
   *"Redo it: exact 5x2 grid of equal cards, no text, and make every character clearly different in silhouette and colors."*
4. Mandami le immagini: ritaglio le carte una per una e da ognuna ricavo anche l'avatar per il campo di battaglia.

Nome, stelle, attacco e salute li scrive il gioco sopra la carta: per questo nel prompt chiedo di **non** mettere testi o numeri, e di lasciare la parte alta e quella bassa dell'illustrazione un po' più tranquille.

---

## 1. Umani — salva come `razza-umani.png`

```
Create ONE image, landscape 16:9, highest resolution: a sheet of 10 fantasy trading cards for the HUMAN faction of a card game, arranged in an exact grid of 5 columns x 2 rows.

CARD FORMAT (identical for all 10 cards)
- Every card is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each card has a THICK, glossy, ornate frame in the style of the 2010s browser card game "Rise of Mythos", about 6% of the card width. The frame color shows the rarity and must be bright, saturated and unmistakable:
  - COMMON = vivid emerald GREEN frame
  - NORMAL = vivid royal BLUE frame
  - RARE = vivid ORANGE-GOLD frame with a soft glow
  - UNIQUE = vivid crimson RED frame with gold filigree and a strong glow
- Inside the frame the illustration fills the whole card. One character per card, full body, large and centered, three-quarter view facing right, so the subject is instantly readable even at small size.
- Keep the top 15% and the bottom 15% of each illustration calm (sky, ground, soft background), because the game will print the name and the numbers there.
- Style: semi-realistic painted fantasy art, rich detail, vivid saturated colors, dramatic rim lighting.

MAKE EVERY CHARACTER UNMISTAKABLE
The 10 characters must never be confused with each other. Each one has its own silhouette, its own dominant color, its own weapon and its own pose, exactly as described. Do NOT dress them all in the same silver armor: follow the colors given.

CARDS (top row left to right, then bottom row left to right)
1. COMMON green frame - Recruit: a young peasant soldier, no helmet, messy hair, padded BROWN gambeson, small round WOODEN shield and a short sword, nervous stance.
2. COMMON green frame - Village Archer: a lean archer in a deep FOREST-GREEN hood and cloak, drawing a tall longbow, quiver on the back.
3. COMMON green frame - Pikeman: a sturdy soldier with a wide iron kettle hat and a YELLOW-and-RED striped tabard, holding a very long pike planted in the ground and a tall rectangular shield.
4. COMMON green frame - Healing Friar: a bald round-faced monk in a plain BROWN robe with a rope belt, holding a lantern and an open holy book, warm golden light in his hands.
5. NORMAL blue frame - Knight: an armored knight with a tall RED plume, riding a galloping WHITE horse with a RED caparison, couched lance.
6. NORMAL blue frame - Siege Engineer: a stocky bearded engineer with goggles and a leather apron, standing next to a small wooden catapult, a wrench in his hand.
7. NORMAL blue frame - Mercenary Berserker: a huge bare-chested bearded warrior wrapped in a BEAR FUR, war paint, swinging an enormous two-handed great-axe.
8. RARE orange frame - Paladin: a tall warrior in shining WHITE-and-GOLD plate armor with a white cape, holding a glowing holy warhammer.
9. RARE orange frame - Griffon Rider: a knight in a sky-blue cloak riding a majestic griffon with spread wings, in flight.
10. UNIQUE red frame - Joan, the Holy Commander: a heroic woman in silver armor with a golden halo, raising a radiant white banner in one hand and a flaming sword in the other.

DO NOT include: any text, letters, numbers, names, icons, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```

---

## 2. Elfi — salva come `razza-elfi.png`

```
Create ONE image, landscape 16:9, highest resolution: a sheet of 10 fantasy trading cards for the ELF faction of a card game, arranged in an exact grid of 5 columns x 2 rows.

CARD FORMAT (identical for all 10 cards)
- Every card is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each card has a THICK, glossy, ornate frame in the style of the 2010s browser card game "Rise of Mythos", about 6% of the card width. The frame color shows the rarity and must be bright, saturated and unmistakable:
  - COMMON = vivid emerald GREEN frame
  - NORMAL = vivid royal BLUE frame
  - RARE = vivid ORANGE-GOLD frame with a soft glow
  - UNIQUE = vivid crimson RED frame with gold filigree and a strong glow
- Inside the frame the illustration fills the whole card. One character per card, full body, large and centered, three-quarter view facing right, so the subject is instantly readable even at small size.
- Keep the top 15% and the bottom 15% of each illustration calm (sky, ground, soft background), because the game will print the name and the numbers there.
- Style: semi-realistic painted fantasy art, rich detail, vivid saturated colors, dramatic rim lighting, enchanted forest settings.

MAKE EVERY CHARACTER UNMISTAKABLE
The 10 characters must never be confused with each other. Each one has its own silhouette, its own dominant color, its own weapon and its own pose, exactly as described. Do NOT make them all green elves with bows: follow the descriptions.

CARDS (top row left to right, then bottom row left to right)
1. COMMON green frame - Forest Scout: a slim young elf in a cloak made of LIGHT-GREEN leaves, crouching with a short bow, alert.
2. COMMON green frame - Forest Wolf: a big GREY wolf with glowing green runes on its fur, snarling, mid-leap. No rider.
3. COMMON green frame - Blade Dancer: an elf woman in flowing CRIMSON silk, spinning with two curved blades, long braided hair.
4. COMMON green frame - Druid: an old elf with a long white beard, a crown of ANTLERS and a mossy brown robe, holding a wooden staff with a glowing green seed.
5. NORMAL blue frame - Stag Rider: an elf warrior in bronze armor riding a giant WHITE stag with huge antlers, charging.
6. NORMAL blue frame - Shadow Panther: a sleek BLACK panther with silver moon-shaped markings and glowing violet eyes, stalking. No rider.
7. NORMAL blue frame - Oak Sentinel: a broad elf guard in heavy armor made of DARK WOOD and bark, holding a huge round shield shaped like a leaf.
8. RARE orange frame - Ancient Treant: a towering walking tree with a wise bark face, branches as arms, moss and flowers, roots as feet.
9. RARE orange frame - Royal Eagle: a gigantic GOLDEN-BROWN eagle with wings fully spread, diving from the sky. No rider.
10. UNIQUE red frame - The White Unicorn: a radiant pure-white unicorn with a glowing spiral horn and a shimmering silver mane, rearing up in a beam of light.

DO NOT include: any text, letters, numbers, names, icons, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```

---

## 3. Non-morti — salva come `razza-nonmorti.png`

```
Create ONE image, landscape 16:9, highest resolution: a sheet of 10 fantasy trading cards for the UNDEAD faction of a card game, arranged in an exact grid of 5 columns x 2 rows.

CARD FORMAT (identical for all 10 cards)
- Every card is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each card has a THICK, glossy, ornate frame in the style of the 2010s browser card game "Rise of Mythos", about 6% of the card width. The frame color shows the rarity and must be bright, saturated and unmistakable:
  - COMMON = vivid emerald GREEN frame
  - NORMAL = vivid royal BLUE frame
  - RARE = vivid ORANGE-GOLD frame with a soft glow
  - UNIQUE = vivid crimson RED frame with gold filigree and a strong glow
- Inside the frame the illustration fills the whole card. One character per card, full body, large and centered, three-quarter view facing right, so the subject is instantly readable even at small size.
- Keep the top 15% and the bottom 15% of each illustration calm (sky, ground, soft background), because the game will print the name and the numbers there.
- Style: semi-realistic painted dark fantasy art, rich detail, vivid colors despite the dark theme, eerie glowing light. Not gory: no blood, no open wounds.

MAKE EVERY CHARACTER UNMISTAKABLE
The 10 characters must never be confused with each other. Each one has its own silhouette, its own dominant color, its own weapon and its own pose, exactly as described. Do NOT make them all similar grey skeletons.

CARDS (top row left to right, then bottom row left to right)
1. COMMON green frame - Skeleton Warrior: a plain bone-white skeleton with a rusty sword and a cracked round shield, in a fighting stance.
2. COMMON green frame - Shambling Zombie: a fat, slow, PALE-GREEN-skinned zombie in torn peasant rags, arms stretched forward.
3. COMMON green frame - Skeleton Archer: a skeleton wearing a tattered DARK-RED hood, drawing a black bow with a glowing green arrow.
4. COMMON green frame - Vampire Bat: a giant black bat with glowing red eyes and wide leathery wings, flying.
5. NORMAL blue frame - Ghoul: a hunched, wiry, ash-grey creature on all fours with very long claws and a feral face.
6. NORMAL blue frame - Banshee: a translucent glowing PALE-BLUE ghost woman with long floating hair and a wailing open mouth, no legs, trailing mist.
7. NORMAL blue frame - Necromancer: a hooded sorcerer in deep PURPLE robes, holding a staff topped with a skull burning with green fire.
8. RARE orange frame - Death Knight: a knight in spiked BLACK armor with glowing blue eyes, riding a skeletal horse wreathed in blue flames.
9. RARE orange frame - Bone Golem: a huge hulking giant built from hundreds of bones and skulls, glowing green in the gaps.
10. UNIQUE red frame - The Vampire Count: an elegant pale aristocrat with slicked black hair, a high-collared BLOOD-RED cape and a rapier, standing before a gothic moonlit castle.

DO NOT include: any text, letters, numbers, names, icons, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```

---

## 4. Goblin — salva come `razza-goblin.png`

```
Create ONE image, landscape 16:9, highest resolution: a sheet of 10 fantasy trading cards for the GOBLIN faction of a card game, arranged in an exact grid of 5 columns x 2 rows.

CARD FORMAT (identical for all 10 cards)
- Every card is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each card has a THICK, glossy, ornate frame in the style of the 2010s browser card game "Rise of Mythos", about 6% of the card width. The frame color shows the rarity and must be bright, saturated and unmistakable:
  - COMMON = vivid emerald GREEN frame
  - NORMAL = vivid royal BLUE frame
  - RARE = vivid ORANGE-GOLD frame with a soft glow
  - UNIQUE = vivid crimson RED frame with gold filigree and a strong glow
- Inside the frame the illustration fills the whole card. One character per card, full body, large and centered, three-quarter view facing right, so the subject is instantly readable even at small size.
- Keep the top 15% and the bottom 15% of each illustration calm (sky, ground, soft background), because the game will print the name and the numbers there.
- Style: semi-realistic painted fantasy art with a touch of humor, rich detail, vivid saturated colors, dramatic lighting, rocky badlands and caves.

MAKE EVERY CHARACTER UNMISTAKABLE
The 10 characters must never be confused with each other. Each one has its own silhouette, its own size, its own dominant color, its own weapon and its own pose, exactly as described. Do NOT make them all identical small green goblins.

CARDS (top row left to right, then bottom row left to right)
1. COMMON green frame - Goblin Raider: a small skinny green goblin with huge pointy ears, patched leather and a crude jagged dagger, sneaky grin.
2. COMMON green frame - Goblin Slinger: a small goblin with big brass goggles and a YELLOW bandana, whirling a sling, a sack of rocks at the belt.
3. COMMON green frame - Goblin Bomber: a goblin running with a big barrel of black powder on his back and a lit fuse sparking, crazy eyes.
4. COMMON green frame - Goblin Shaman: a goblin in a colorful FEATHERED mask and bone necklaces, holding a totem staff with glowing purple smoke.
5. NORMAL blue frame - Wolf Rider: a goblin in a horned helmet riding a big mangy BROWN warg, waving a spear.
6. NORMAL blue frame - Orc Brute: a big muscular DARK-GREEN orc with tusks, a mohawk and a spiked wooden club, much taller than the goblins.
7. NORMAL blue frame - Rocket Goblin: a goblin strapped to a smoking homemade rocket, flying through the air leaving a trail of fire, aviator cap.
8. RARE orange frame - Cave Troll: a massive GREY-BLUE stone-skinned troll with a huge rock club, small head, long arms.
9. RARE orange frame - Goblin War Machine: a rickety wooden steam tank with a cannon, smoke stacks and two goblins driving it.
10. UNIQUE red frame - Bruk the Two-Headed Ogre: an enormous two-headed ogre in iron armor plates and chains, each head with a different expression, holding a giant anchor as a weapon.

DO NOT include: any text, letters, numbers, names, icons, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```

---

## 5. Draghi — salva come `razza-draghi.png`

```
Create ONE image, landscape 16:9, highest resolution: a sheet of 10 fantasy trading cards for the DRAGON faction of a card game, arranged in an exact grid of 5 columns x 2 rows.

CARD FORMAT (identical for all 10 cards)
- Every card is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each card has a THICK, glossy, ornate frame in the style of the 2010s browser card game "Rise of Mythos", about 6% of the card width. The frame color shows the rarity and must be bright, saturated and unmistakable:
  - COMMON = vivid emerald GREEN frame
  - NORMAL = vivid royal BLUE frame
  - RARE = vivid ORANGE-GOLD frame with a soft glow
  - UNIQUE = vivid crimson RED frame with gold filigree and a strong glow
- Inside the frame the illustration fills the whole card. One character per card, full body, large and centered, three-quarter view facing right, so the subject is instantly readable even at small size.
- Keep the top 15% and the bottom 15% of each illustration calm (sky, ground, soft background), because the game will print the name and the numbers there.
- Style: semi-realistic painted fantasy art, rich detail, vivid saturated colors, dramatic lighting, volcanic mountains and skies.

MAKE EVERY CHARACTER UNMISTAKABLE
The 10 characters must never be confused with each other. Each one has its own silhouette, its own size, its own dominant color, its own weapon and its own pose, exactly as described. Do NOT make them all similar red dragons: follow the colors given.

CARDS (top row left to right, then bottom row left to right)
1. COMMON green frame - Fire Whelp: a small, cute but fierce ORANGE dragon whelp the size of a dog, flapping tiny wings, puffing a small flame.
2. COMMON green frame - Scaled Kobold: a small upright TEAL-scaled lizard-person with a spear and a wooden shield, yellow eyes.
3. COMMON green frame - Fire Salamander: a long black-and-ORANGE spotted lizard crawling low on the ground, spitting a jet of fire.
4. COMMON green frame - Dragon Priestess: a woman in flowing RED-and-gold robes wearing a dragon-skull headdress, holding a glowing ember in her hands.
5. NORMAL blue frame - Drake Rider: a lizard warrior riding a fast two-legged raptor-like drake with feathers, lance forward.
6. NORMAL blue frame - Venom Wyvern: a lean serpentine EMERALD-GREEN wyvern with two legs and bat wings, dripping green venom.
7. NORMAL blue frame - Draconic Guardian: a tall dragon-headed knight in heavy BRONZE scale armor, holding a huge shield shaped like a dragon's head.
8. RARE orange frame - Red Dragon: a large classic RED dragon with spread wings, roaring and breathing fire from a rocky peak.
9. RARE orange frame - Phoenix: a magnificent bird made of living golden fire, wings spread, sparks and flames trailing behind.
10. UNIQUE red frame - The Ancient Dragon: a colossal ancient GOLD-and-bronze dragon with many horns and a long beard, coiled around a mountain peak, eyes glowing.

DO NOT include: any text, letters, numbers, names, icons, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```

---

## 6. Angeli — salva come `razza-angeli.png`

```
Create ONE image, landscape 16:9, highest resolution: a sheet of 10 fantasy trading cards for the ANGEL faction of a card game, arranged in an exact grid of 5 columns x 2 rows.

CARD FORMAT (identical for all 10 cards)
- Every card is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each card has a THICK, glossy, ornate frame in the style of the 2010s browser card game "Rise of Mythos", about 6% of the card width. The frame color shows the rarity and must be bright, saturated and unmistakable:
  - COMMON = vivid emerald GREEN frame
  - NORMAL = vivid royal BLUE frame
  - RARE = vivid ORANGE-GOLD frame with a soft glow
  - UNIQUE = vivid crimson RED frame with gold filigree and a strong glow
- Inside the frame the illustration fills the whole card. One character per card, full body, large and centered, three-quarter view facing right, so the subject is instantly readable even at small size.
- Keep the top 15% and the bottom 15% of each illustration calm (sky, ground, soft background), because the game will print the name and the numbers there.
- Style: semi-realistic painted fantasy art, rich detail, vivid saturated colors, radiant heavenly light, clouds and marble temples. All characters are adults.

MAKE EVERY CHARACTER UNMISTAKABLE
The 10 characters must never be confused with each other. Each one has its own silhouette, its own dominant color, its own weapon and its own pose, exactly as described. Do NOT make them all identical white winged women.

CARDS (top row left to right, then bottom row left to right)
1. COMMON green frame - Celestial Novice: a young adult acolyte with small white wings, a simple PALE-BLUE tunic and a plain spear, standing on clouds.
2. COMMON green frame - Archer of Light: a winged archer in GREEN-and-white garments drawing a bow made of golden light.
3. COMMON green frame - Light Wisp: a floating sphere of bright golden light with two small feathered wings, no body, sparkles around it.
4. COMMON green frame - Sun Priestess: a priestess in long WHITE-and-GOLD robes holding a staff topped with a radiant sun disc, no wings.
5. NORMAL blue frame - Valkyrie: a warrior woman with a winged helmet and a round shield, riding a white PEGASUS in flight.
6. NORMAL blue frame - Temple Guardian: a living statue of white MARBLE with gold inlays, wingless, holding a tall tower shield, cracks of light in the stone.
7. NORMAL blue frame - Inquisitor: a hooded zealot in RED-and-white robes with a burning two-handed sword, stern face, no wings.
8. RARE orange frame - Archangel: a tall armored angel with six huge white wings, golden armor and a flaming sword raised high.
9. RARE orange frame - Celestial Lion: a great GOLDEN lion with large feathered wings and a glowing mane, roaring. No rider.
10. UNIQUE red frame - The Seraph: a majestic being made of white and golden fire with six blazing wings wrapped around it, a crown of light above its head, almost blinding.

DO NOT include: any text, letters, numbers, names, icons, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```

---

## 7. Eroi — salva come `eroi.png`

```
Create ONE image, landscape 4:3, highest resolution: a sheet of 6 hero portraits for a fantasy card game, arranged in an exact grid of 3 columns x 2 rows.

FORMAT
- Every portrait is a vertical 3:4 rectangle with rounded corners, all the same size, separated by an even dark gap on a plain dark background.
- Each portrait has a THICK, ornate PURPLE-and-GOLD frame with small gems at the corners, the same for all six heroes, clearly different from normal cards.
- Each hero is shown from the knees up, facing the viewer slightly turned, heroic and imposing, filling the portrait. Behind each hero, a background in the faction's colors.
- Style: semi-realistic painted fantasy art in the style of the 2010s browser card game "Rise of Mythos", rich detail, vivid saturated colors, dramatic lighting.
- The six heroes must be completely different from each other in silhouette, colors and look.

HEROES (top row left to right, then bottom row left to right)
1. King Aldric (Humans): a mature king with a short grey beard, a golden crown, a royal BLUE cloak with fur trim over silver armor, a long sword planted point-down in front of him, castle banners behind.
2. Sylwen (Elves): an elf queen with long silver hair and a circlet of leaves, emerald-and-gold armor, an ornate white bow in her hand, ancient forest and soft green light behind.
3. Lord Mor'ghul (Undead): a lich king, a skeletal face with burning green eyes, a crown of black bones, tattered dark purple robes, a staff with a green flame, graveyard and green mist behind.
4. Grizzak (Goblins): a goblin warlord, bigger than other goblins, a horned iron helmet, a belt full of bombs, a jagged cleaver, a cunning grin, rocky war camp with smoke behind.
5. Ignivar (Dragons): a tall warrior in RED dragon-scale armor with a horned dragon helmet and a fiery cape, a red dragon looming behind him over a volcano.
6. Seraphiel (Angels): an angel commander with four white wings, silver-and-gold armor, a glowing halo and a spear of light, heavenly clouds and golden rays behind.

DO NOT include: any text, letters, numbers, names, icons, watermarks, or user interface. Nothing crosses from one portrait into another.
```

---

## Tutte le carte in un'unica immagine, stile Rise of Mythos — salva come `tutte-le-carte.png`

```
Create ONE image, aspect ratio 5:4, at the HIGHEST resolution available (4K if possible): a sheet of 60 fantasy trading cards for a card game, arranged in an exact grid of 10 COLUMNS x 6 ROWS. Each row contains exactly 10 cards and is one faction.

ART STYLE (very important, same for all 60 cards)
The style of the 2010s Asian browser card games such as "Rise of Mythos":
- 2D digital illustration, NOT photorealistic and NOT a 3D render, but also not a childish cartoon: a stylized fantasy game-art look influenced by Korean and Chinese MMO and manhwa art.
- Clean, confident dark outlines; cel-shading with smooth soft gradients; strong glossy highlights on armor, metal and gems.
- Bright, saturated jewel-tone colors (royal blue, emerald, gold, crimson, violet), high contrast, clean and readable.
- Stylized heroic proportions: youthful handsome or fierce faces, slightly large expressive eyes, sharp hair spikes and flowing locks, slightly oversized weapons, shoulder pads and gauntlets.
- Dynamic but simple poses, character large and centered, full body or knees up, filling most of the card.
- Simple soft backgrounds: a light sky gradient, a few clouds or a hint of landscape in the faction's colors, kept low-detail so the character stands out.
- Monsters and animals in the same polished game-art style: bold shapes, glowing eyes, clean shading.

CARD FORMAT (identical for all 60 cards)
- Every card is a vertical 3:4 rectangle with slightly rounded corners, all exactly the same size, separated by an even thin dark gap on a plain dark background. Exactly 10 cards per row, exactly 6 rows.
- Each card has a THICK glossy beveled frame like Rise of Mythos cards, with small decorative corners. The frame color shows the rarity and must be bright and unmistakable even at small size. In EVERY row the order is the same:
  - columns 1-4 = COMMON = vivid emerald GREEN frame
  - columns 5-7 = NORMAL = vivid royal BLUE frame
  - columns 8-9 = RARE = vivid ORANGE-GOLD frame with a soft glow
  - column 10 = UNIQUE = vivid crimson RED frame with gold ornaments and a strong glow
- The illustration fills the whole inside of the frame. Keep the top and bottom edges of each illustration simple, because the game prints the name and numbers there.

MAKE EVERY CHARACTER UNMISTAKABLE
No two characters may look alike. Each has its own silhouette, size, dominant color and weapon as written. Do not dress characters of the same faction all in the same armor or colors.

ROW 1 - HUMANS:
1 Recruit: young peasant, brown padded jacket, wooden round shield, short sword, no helmet. 2 Village Archer: forest-green hood, longbow. 3 Pikeman: iron kettle hat, yellow-and-red striped tabard, very long pike, tall shield. 4 Healing Friar: bald monk, brown robe, lantern and holy book. 5 Knight: red plume, on a white horse with red caparison, lance. 6 Siege Engineer: stocky, goggles, leather apron, small catapult. 7 Berserker: huge bare-chested man in a bear fur, giant great-axe. 8 Paladin: white-and-gold plate, glowing warhammer. 9 Griffon Rider: knight in sky-blue cloak on a flying griffon. 10 Joan the Holy Commander: woman in silver armor with halo, white banner and flaming sword.

ROW 2 - ELVES:
1 Forest Scout: slim elf in light-green leaf cloak, short bow, crouching. 2 Forest Wolf: big grey wolf with glowing green runes. 3 Blade Dancer: elf woman in crimson silk, two curved blades, spinning. 4 Druid: old elf, antler crown, mossy robe, staff with glowing seed. 5 Stag Rider: elf in bronze armor on a giant white stag. 6 Shadow Panther: black panther with silver moon markings, violet eyes. 7 Oak Sentinel: elf guard in dark wooden armor, huge leaf-shaped shield. 8 Ancient Treant: towering walking tree with a wise face. 9 Royal Eagle: gigantic golden-brown eagle, wings spread. 10 White Unicorn: radiant white unicorn with glowing horn, rearing.

ROW 3 - UNDEAD (no gore, no blood):
1 Skeleton Warrior: bone-white skeleton, rusty sword, cracked shield. 2 Zombie: fat pale-green zombie in rags, arms forward. 3 Skeleton Archer: skeleton in dark-red hood, black bow, green arrow. 4 Vampire Bat: giant black bat, red eyes. 5 Ghoul: hunched ash-grey creature on all fours, long claws. 6 Banshee: translucent pale-blue ghost woman, floating hair, no legs. 7 Necromancer: purple-robed sorcerer, skull staff with green fire. 8 Death Knight: spiked black armor on a skeletal horse in blue flames. 9 Bone Golem: hulking giant made of bones and skulls. 10 Vampire Count: pale aristocrat in blood-red high-collared cape, rapier.

ROW 4 - GOBLINS:
1 Goblin Raider: skinny green goblin, huge ears, jagged dagger. 2 Goblin Slinger: brass goggles, yellow bandana, sling. 3 Goblin Bomber: running with a powder barrel and lit fuse. 4 Goblin Shaman: feathered mask, bone necklaces, totem with purple smoke. 5 Wolf Rider: goblin in horned helmet on a brown warg. 6 Orc Brute: big dark-green orc with tusks, mohawk, spiked club. 7 Rocket Goblin: goblin flying on a smoking rocket. 8 Cave Troll: massive grey-blue stone-skinned troll, rock club. 9 Goblin War Machine: wooden steam tank with cannon, goblins driving. 10 Bruk the Two-Headed Ogre: enormous two-headed ogre in iron plates, giant anchor.

ROW 5 - DRAGONS:
1 Fire Whelp: small orange dragon whelp puffing flame. 2 Scaled Kobold: small teal lizard-person, spear and shield. 3 Fire Salamander: black-and-orange lizard spitting fire. 4 Dragon Priestess: woman in red-and-gold robes, dragon-skull headdress. 5 Drake Rider: lizard warrior on a raptor-like drake. 6 Venom Wyvern: emerald-green serpentine wyvern dripping venom. 7 Draconic Guardian: dragon-headed knight in bronze scale armor, dragon-head shield. 8 Red Dragon: large red dragon breathing fire. 9 Phoenix: bird of living golden fire. 10 Ancient Dragon: colossal gold-and-bronze dragon coiled on a peak.

ROW 6 - ANGELS (all adults):
1 Celestial Novice: young adult with small wings, pale-blue tunic, spear. 2 Archer of Light: winged archer in green-and-white, golden bow of light. 3 Light Wisp: glowing golden orb with two small wings. 4 Sun Priestess: white-and-gold robes, sun-disc staff, no wings. 5 Valkyrie: winged helmet, round shield, on a white pegasus. 6 Temple Guardian: living white marble statue with gold inlays, tower shield. 7 Inquisitor: hooded zealot in red-and-white, burning two-handed sword. 8 Archangel: six white wings, golden armor, flaming sword. 9 Celestial Lion: golden winged lion, glowing mane. 10 The Seraph: being of white and golden fire with six blazing wings.

DO NOT include: any text, letters, numbers, names, icons, stars, stat symbols, watermarks, or user interface. Nothing crosses from one card into another.
```
