// The Ashen Ledger — every countable thing in the game lives here:
// 60 cards, 27 foes (24 + 3 bosses), 30 relics, 10 potions, 16 events,
// 3 acts of 15 floors, 4 modes. The renderer and the footer ticker
// read these tables, so the counts on screen are the counts in play.

export const W = 1280, H = 800;

export const MODES = [
  { id:'campaign', name:'CAMPAIGN', key:'1', desc:'3 acts · 45 floors · 3 bosses', detail:'Climb the Ledger Spire. Every act ends in a boss room.' },
  { id:'daily',    name:'DAILY SEED', key:'2', desc:'One seed for everyone today', detail:'Same map, same cards, same foes — score is the contest.' },
  { id:'endless',  name:'ENDLESS', key:'3', desc:'Acts repeat, foes grow +12%', detail:'How deep does your deck go before the ledger closes?' },
  { id:'bossrush', name:'BOSS RUSH', key:'4', desc:'Boss every 3 floors, rich rewards', detail:'Short, brutal, generous. Draft fast or fall.' },
];

export const ACTS = [
  { name:'ACT I — THE CINDER STAIR', hue:28,  sky:'#2a140d', floor:'#3d2013', accent:'#ff9a3c', boss:'cinderwarden' },
  { name:'ACT II — THE DROWNED VAULT', hue:196, sky:'#0b1c26', floor:'#12303d', accent:'#4fd8e8', boss:'vaultmother' },
  { name:'ACT III — THE ASHEN LEDGER', hue:268, sky:'#1b1028', floor:'#2b1a3d', accent:'#c99aff', boss:'ledgerkeeper' },
];

// Card fields: cost, type, rarity, dmg, block, draw, energy, heal, gold,
// vuln/weak/poison/burn (on target), str/dex (self, lasting), hits,
// aoe, exhaust, retain, selfDmg, up = upgraded deltas.
export const CARDS = [
 // — starter / common attacks —
 {id:'strike', name:'Ember Strike', cost:1, type:'Attack', rarity:'Starter', glyph:'⚔', dmg:6, up:{dmg:3}, text:'Deal 6 damage.'},
 {id:'guard', name:'Ash Guard', cost:1, type:'Skill', rarity:'Starter', glyph:'⛨', block:5, up:{block:3}, text:'Gain 5 Block.'},
 {id:'jab', name:'Quick Jab', cost:0, type:'Attack', rarity:'Common', glyph:'➤', dmg:3, draw:1, up:{dmg:2}, text:'Deal 3. Draw 1.'},
 {id:'cleave', name:'Cleave', cost:1, type:'Attack', rarity:'Common', glyph:'☾', dmg:5, aoe:1, up:{dmg:3}, text:'Deal 5 to ALL foes.'},
 {id:'heavy', name:'Ledger Slam', cost:2, type:'Attack', rarity:'Common', glyph:'⬢', dmg:14, up:{dmg:5}, text:'Deal 14 damage.'},
 {id:'twin', name:'Twin Sparks', cost:1, type:'Attack', rarity:'Common', glyph:'✦', dmg:4, hits:2, up:{dmg:2}, text:'Deal 4 twice.'},
 {id:'pierce', name:'Piercing Quill', cost:1, type:'Attack', rarity:'Common', glyph:'✒', dmg:7, vuln:1, up:{dmg:3,vuln:1}, text:'Deal 7. Apply 1 Vulnerable.'},
 {id:'sweep', name:'Low Sweep', cost:1, type:'Attack', rarity:'Common', glyph:'≋', dmg:5, weak:1, up:{dmg:3}, text:'Deal 5. Apply 1 Weak.'},
 {id:'venom', name:'Venom Ink', cost:1, type:'Skill', rarity:'Common', glyph:'☠', poison:4, up:{poison:3}, text:'Apply 4 Poison.'},
 {id:'kindle', name:'Kindle', cost:1, type:'Skill', rarity:'Common', glyph:'♨', burn:3, up:{burn:2}, text:'Apply 3 Burn.'},
 {id:'brace', name:'Brace', cost:1, type:'Skill', rarity:'Common', glyph:'▣', block:8, up:{block:4}, text:'Gain 8 Block.'},
 {id:'study', name:'Study the Ledger', cost:1, type:'Skill', rarity:'Common', glyph:'☰', draw:2, up:{draw:1}, text:'Draw 2 cards.'},
 {id:'sip', name:'Ember Sip', cost:0, type:'Skill', rarity:'Common', glyph:'♡', heal:3, exhaust:1, up:{heal:3}, text:'Heal 3. Exhaust.'},
 {id:'coin', name:'Coin Toss', cost:0, type:'Skill', rarity:'Common', glyph:'◉', gold:12, exhaust:1, up:{gold:10}, text:'Gain 12 gold. Exhaust.'},
 {id:'shove', name:'Shove', cost:1, type:'Attack', rarity:'Common', glyph:'➥', dmg:4, block:4, up:{dmg:2,block:2}, text:'Deal 4. Gain 4 Block.'},
 {id:'flurry', name:'Flurry of Pages', cost:1, type:'Attack', rarity:'Common', glyph:'❧', dmg:2, hits:3, up:{dmg:1}, text:'Deal 2 three times.'},
 // — uncommon —
 {id:'upper', name:'Uppercut', cost:2, type:'Attack', rarity:'Uncommon', glyph:'⇑', dmg:12, weak:2, vuln:2, up:{dmg:4}, text:'Deal 12. 2 Weak, 2 Vulnerable.'},
 {id:'wall', name:'Iron Page Wall', cost:2, type:'Skill', rarity:'Uncommon', glyph:'▦', block:16, up:{block:6}, text:'Gain 16 Block.'},
 {id:'rally', name:'Rally', cost:1, type:'Power', rarity:'Uncommon', glyph:'⚑', str:2, up:{str:1}, text:'Gain 2 Strength.'},
 {id:'footwork', name:'Footwork', cost:1, type:'Power', rarity:'Uncommon', glyph:'♞', dex:2, up:{dex:1}, text:'Gain 2 Dexterity.'},
 {id:'adrenal', name:'Adrenaline', cost:0, type:'Skill', rarity:'Uncommon', glyph:'⚡', energy:1, draw:1, exhaust:1, up:{energy:1}, text:'Gain 1 Energy. Draw 1. Exhaust.'},
 {id:'blood', name:'Blood Price', cost:0, type:'Skill', rarity:'Uncommon', glyph:'†', selfDmg:3, energy:2, exhaust:1, up:{energy:1}, text:'Lose 3 HP. Gain 2 Energy. Exhaust.'},
 {id:'harvest', name:'Harvest', cost:1, type:'Attack', rarity:'Uncommon', glyph:'☭', dmg:8, gold:8, up:{dmg:4,gold:6}, text:'Deal 8. Gain 8 gold.'},
 {id:'drain', name:'Ink Drain', cost:1, type:'Attack', rarity:'Uncommon', glyph:'♱', dmg:6, heal:3, up:{dmg:3,heal:2}, text:'Deal 6. Heal 3.'},
 {id:'storm', name:'Spark Storm', cost:2, type:'Attack', rarity:'Uncommon', glyph:'☇', dmg:6, aoe:1, burn:2, up:{dmg:3}, text:'Deal 6 to ALL. 2 Burn to ALL.'},
 {id:'toxcloud', name:'Toxic Cloud', cost:1, type:'Skill', rarity:'Uncommon', glyph:'☁', poison:3, aoe:1, up:{poison:2}, text:'Apply 3 Poison to ALL.'},
 {id:'parry', name:'Riposte', cost:1, type:'Skill', rarity:'Uncommon', glyph:'⚜', block:6, dmg:6, up:{block:3,dmg:3}, text:'Gain 6 Block. Deal 6.'},
 {id:'meditate', name:'Meditate', cost:1, type:'Skill', rarity:'Uncommon', glyph:'☯', energy:1, draw:2, up:{draw:1}, text:'Gain 1 Energy. Draw 2.'},
 {id:'execute', name:'Execute', cost:2, type:'Attack', rarity:'Uncommon', glyph:'☠', dmg:10, bonusLow:12, up:{dmg:4,bonusLow:6}, text:'Deal 10. +12 if foe below half HP.'},
 {id:'armorup', name:'Plated Pages', cost:1, type:'Power', rarity:'Uncommon', glyph:'⛉', plated:3, up:{plated:2}, text:'Gain 3 Plated (Block each turn).'},
 {id:'thorns', name:'Thorn Binding', cost:1, type:'Power', rarity:'Uncommon', glyph:'♣', thorns:3, up:{thorns:2}, text:'Attackers take 3 damage.'},
 {id:'secondwind', name:'Second Wind', cost:1, type:'Skill', rarity:'Uncommon', glyph:'≀', heal:6, draw:1, exhaust:1, up:{heal:4}, text:'Heal 6. Draw 1. Exhaust.'},
 // — rare —
 {id:'inferno', name:'INFERNO', cost:3, type:'Attack', rarity:'Rare', glyph:'♨', dmg:12, aoe:1, burn:4, exhaust:1, up:{dmg:6}, text:'Deal 12 to ALL. 4 Burn. Exhaust.'},
 {id:'bludgeon', name:'Final Entry', cost:3, type:'Attack', rarity:'Rare', glyph:'⬣', dmg:32, up:{dmg:10}, text:'Deal 32 damage.'},
 {id:'demon', name:'Ashen Form', cost:2, type:'Power', rarity:'Rare', glyph:'♛', str:3, dex:1, up:{str:2}, text:'Gain 3 Strength, 1 Dexterity.'},
 {id:'barricade', name:'Barricade', cost:2, type:'Power', rarity:'Rare', glyph:'▩', plated:6, block:8, up:{plated:3}, text:'Gain 8 Block, 6 Plated.'},
 {id:'offering', name:'Offering', cost:0, type:'Skill', rarity:'Rare', glyph:'✟', selfDmg:4, energy:2, draw:3, exhaust:1, up:{draw:2}, text:'Lose 4 HP. +2 Energy, draw 3. Exhaust.'},
 {id:'corpse', name:'Corpse Ink', cost:1, type:'Skill', rarity:'Rare', glyph:'☥', poison:9, up:{poison:5}, text:'Apply 9 Poison.'},
 {id:'blade', name:'Thousand Cuts', cost:2, type:'Power', rarity:'Rare', glyph:'✂', cuts:4, up:{cuts:3}, text:'Every card you play deals 4 to a random foe.'},
 {id:'jugger', name:'Juggernaut', cost:2, type:'Power', rarity:'Rare', glyph:'♜', jugger:6, up:{jugger:4}, text:'Whenever you gain Block, deal 6 to a random foe.'},
 {id:'limit', name:'Double the Ledger', cost:1, type:'Skill', rarity:'Rare', glyph:'×', doubleStr:1, exhaust:1, up:{}, text:'Double your Strength. Exhaust.'},
 {id:'wraith', name:'Wraith Form', cost:2, type:'Power', rarity:'Rare', glyph:'☾', intangible:2, up:{intangible:1}, text:'Take at most 1 damage per hit for 2 turns.'},
 {id:'fiend', name:'Fiend Fire', cost:2, type:'Attack', rarity:'Rare', glyph:'♞', dmg:7, hits:4, exhaust:1, up:{dmg:3}, text:'Deal 7 four times. Exhaust.'},
 {id:'immolate', name:'Immolate', cost:2, type:'Attack', rarity:'Rare', glyph:'☀', dmg:21, aoe:1, selfDmg:3, up:{dmg:7}, text:'Deal 21 to ALL. Lose 3 HP.'},
 {id:'vault', name:'Vault Key', cost:0, type:'Skill', rarity:'Rare', glyph:'⚷', energy:2, exhaust:1, retain:1, up:{energy:1}, text:'Gain 2 Energy. Retain. Exhaust.'},
 {id:'nightmare', name:'Nightmare Page', cost:2, type:'Attack', rarity:'Rare', glyph:'☽', dmg:16, poison:5, weak:2, up:{dmg:6}, text:'Deal 16. 5 Poison, 2 Weak.'},
 {id:'phoenix', name:'Phoenix Ledger', cost:2, type:'Skill', rarity:'Rare', glyph:'♜', heal:12, block:10, exhaust:1, up:{heal:6,block:5}, text:'Heal 12. Gain 10 Block. Exhaust.'},
 {id:'omni', name:'Omniscience', cost:2, type:'Skill', rarity:'Rare', glyph:'◐', draw:4, energy:1, up:{draw:2}, text:'Draw 4. Gain 1 Energy.'},
 // — v2 expansion: combos that reward statuses, block and drafting —
 {id:'ashenarrow', name:'Ashen Arrow', cost:1, type:'Attack', rarity:'Common', glyph:'➹', dmg:5, burn:2, up:{dmg:3}, text:'Deal 5. Apply 2 Burn.'},
 {id:'inkshield', name:'Ink Shield', cost:1, type:'Skill', rarity:'Common', glyph:'⛨', block:7, draw:1, up:{block:4}, text:'Gain 7 Block. Draw 1.'},
 {id:'marginstab', name:'Margin Stab', cost:0, type:'Attack', rarity:'Common', glyph:'†', dmg:4, weak:1, up:{dmg:3}, text:'Deal 4. Apply 1 Weak.'},
 {id:'emberdance', name:'Ember Dance', cost:1, type:'Attack', rarity:'Uncommon', glyph:'♨', dmg:3, hits:3, burn:1, up:{dmg:1}, text:'Deal 3 three times. 1 Burn.'},
 {id:'vaultguard', name:'Vault Guard', cost:1, type:'Skill', rarity:'Uncommon', glyph:'▣', block:10, plated:1, up:{block:5}, text:'Gain 10 Block, 1 Plated.'},
 {id:'siphon', name:'Soul Siphon', cost:1, type:'Attack', rarity:'Uncommon', glyph:'♱', dmg:7, poison:3, heal:2, up:{dmg:3,poison:2}, text:'Deal 7. 3 Poison. Heal 2.'},
 {id:'warledger', name:'War Ledger', cost:1, type:'Power', rarity:'Uncommon', glyph:'⚔', str:1, dex:1, block:6, up:{str:1}, text:'Gain 6 Block, 1 Strength, 1 Dexterity.'},
 {id:'goldrush', name:'Gold Rush', cost:1, type:'Attack', rarity:'Uncommon', glyph:'◉', dmg:9, gold:14, up:{dmg:4,gold:8}, text:'Deal 9. Gain 14 gold.'},
 {id:'cataclysm', name:'CATACLYSM', cost:3, type:'Attack', rarity:'Rare', glyph:'☀', dmg:16, aoe:1, vuln:2, weak:2, exhaust:1, up:{dmg:6}, text:'Deal 16 to ALL. 2 Vulnerable, 2 Weak. Exhaust.'},
 {id:'eternalpage', name:'Eternal Page', cost:2, type:'Power', rarity:'Rare', glyph:'∞', plated:4, thorns:2, draw:1, up:{plated:2}, text:'Gain 4 Plated, 2 Thorns. Draw 1.'},
 {id:'reaperink', name:'Reaper Ink', cost:2, type:'Attack', rarity:'Rare', glyph:'☠', dmg:14, poison:6, bonusLow:10, up:{dmg:5,poison:3}, text:'Deal 14. 6 Poison. +10 if foe below half HP.'},
 {id:'secondledger', name:'Second Ledger', cost:1, type:'Skill', rarity:'Rare', glyph:'☰', draw:3, energy:1, heal:4, exhaust:1, up:{draw:1,heal:3}, text:'Draw 3. Gain 1 Energy. Heal 4. Exhaust.'},
];
export const CARD = Object.fromEntries(CARDS.map(c=>[c.id,c]));

// Foe moves: atk n / multi n×k / block n / buff str / debuff weak|vuln / heal
export const FOES = [
 {id:'cinderimp', name:'Cinder Imp', hp:22, glyph:'♠', col:'#ff7a45', moves:[['atk',6],['atk',8],['debuff','weak']]},
 {id:'ashrat', name:'Ash Rat', hp:16, glyph:'♟', col:'#c9a37a', moves:[['atk',4],['multi',3,2],['atk',5]]},
 {id:'pagewraith', name:'Page Wraith', hp:26, glyph:'☾', col:'#b8c7ff', moves:[['atk',7],['debuff','vuln'],['atk',9]]},
 {id:'inkslime', name:'Ink Slime', hp:30, glyph:'●', col:'#5ad0c8', moves:[['atk',6],['block',8],['atk',10]]},
 {id:'cultist', name:'Ledger Cultist', hp:34, glyph:'♱', col:'#e8d28a', moves:[['buff',2],['atk',8],['atk',11]]},
 {id:'thornbeast', name:'Thorn Beast', hp:40, glyph:'♣', col:'#7dd87d', moves:[['multi',4,2],['atk',12],['block',10]]},
 {id:'drowned', name:'Drowned Clerk', hp:38, glyph:'♆', col:'#4fd8e8', moves:[['atk',9],['debuff','weak'],['multi',5,2]]},
 {id:'vaultbat', name:'Vault Bat', hp:20, glyph:'🦇', col:'#c99aff', moves:[['multi',3,3],['atk',7]]},
 {id:'rustknight', name:'Rust Knight', hp:52, glyph:'♞', col:'#d88a5a', moves:[['atk',11],['block',14],['atk',15]]},
 {id:'mimic', name:'Ledger Mimic', hp:44, glyph:'▣', col:'#ffb84f', moves:[['atk',10],['atk',13],['debuff','vuln']]},
 {id:'pyre', name:'Pyre Acolyte', hp:36, glyph:'♨', col:'#ff5a3c', moves:[['atk',8],['buff',2],['multi',6,2]]},
 {id:'frost', name:'Frost Archivist', hp:42, glyph:'❄', col:'#aee6ff', moves:[['debuff','weak'],['atk',10],['block',12]]},
 {id:'spider', name:'Margin Spider', hp:28, glyph:'✸', col:'#9fe870', moves:[['atk',7],['debuff','vuln'],['multi',4,3]]},
 {id:'golem', name:'Index Golem', hp:68, glyph:'⬢', col:'#b0a89a', moves:[['atk',14],['block',16],['atk',18]]},
 {id:'spectre', name:'Redaction Spectre', hp:46, glyph:'◐', col:'#e8e8ff', moves:[['atk',12],['debuff','weak'],['atk',9]]},
 {id:'harpy', name:'Footnote Harpy', hp:34, glyph:'♬', col:'#ffd24f', moves:[['multi',4,2],['atk',11]]},
 {id:'brute', name:'Margin Brute', hp:60, glyph:'♜', col:'#ff8a8a', moves:[['atk',13],['buff',3],['atk',16]]},
 {id:'oracle', name:'Sealed Oracle', hp:48, glyph:'◉', col:'#8affd1', moves:[['buff',2],['atk',12],['heal',10]]},
 {id:'emberfox', name:'Ember Fox', hp:24, glyph:'♠', col:'#ff9a5a', moves:[['multi',3,2],['atk',8],['debuff','weak']]},
 {id:'tidewraith', name:'Tide Wraith', hp:36, glyph:'♆', col:'#6ae8ff', moves:[['atk',10],['block',12],['multi',5,2]]},
 {id:'quillfiend', name:'Quill Fiend', hp:32, glyph:'✒', col:'#e8d28a', moves:[['atk',8],['debuff','vuln'],['multi',4,3]]},
 {id:'ashserpent', name:'Ash Serpent', hp:44, glyph:'≋', col:'#b8e87a', moves:[['atk',12],['buff',2],['multi',6,2]]},
 {id:'vaultsentinel', name:'Vault Sentinel', hp:62, glyph:'♜', col:'#8ab8ff', moves:[['block',18],['atk',16],['atk',20]]},
 {id:'inkdragon', name:'Ink Dragon', hp:56, glyph:'♛', col:'#ff6ad8', moves:[['multi',6,3],['atk',18],['buff',2],['debuff','weak']]},
 // bosses
 {id:'cinderwarden', name:'THE CINDER WARDEN', hp:105, glyph:'♛', col:'#ff9a3c', boss:1, moves:[['atk',14],['multi',6,3],['buff',2],['atk',20]]},
 {id:'vaultmother', name:'THE VAULT MOTHER', hp:148, glyph:'♕', col:'#4fd8e8', boss:1, moves:[['debuff','weak'],['multi',7,3],['atk',22],['block',20],['buff',3]]},
 {id:'ledgerkeeper', name:'THE LEDGER KEEPER', hp:195, glyph:'☠', col:'#c99aff', boss:1, moves:[['atk',24],['multi',8,3],['debuff','vuln'],['buff',3],['atk',30]]},
];
export const FOE = Object.fromEntries(FOES.map(f=>[f.id,f]));

export const RELICS = [
 {id:'emberheart', name:'Ember Heart', glyph:'♡', text:'+12 Max HP, heal 12', on:'pickup'},
 {id:'quill', name:'Sharp Quill', glyph:'✒', text:'Start combat with 1 Strength', on:'combat'},
 {id:'aegis', name:'Paper Aegis', glyph:'⛨', text:'Start combat with 8 Block', on:'combat'},
 {id:'lantern', name:'Ledger Lantern', glyph:'☀', text:'Draw +1 card each turn', on:'turn'},
 {id:'coinpurse', name:'Coin Purse', glyph:'◉', text:'+25% gold from foes', on:'gold'},
 {id:'vial', name:'Vial of Ash', glyph:'⚗', text:'Start combat: 3 Poison to all foes', on:'combat'},
 {id:'boots', name:'Swift Boots', glyph:'♞', text:'First card each combat costs 0', on:'combat'},
 {id:'anchor', name:'Iron Anchor', glyph:'⚓', text:'Block does not expire', on:'passive'},
 {id:'eye', name:'Oracle Eye', glyph:'◉', text:'See all intents (already shown) + draw 1 at combat start', on:'combat'},
 {id:'fang', name:'Vampire Fang', glyph:'†', text:'Heal 2 when a foe dies', on:'kill'},
 {id:'crown', name:'Cinder Crown', glyph:'♛', text:'+1 Energy each turn, -10 Max HP', on:'pickup'},
 {id:'mirror', name:'Mirror Page', glyph:'◐', text:'Duplicate a random card at combat start (to hand)', on:'combat'},
 {id:'thornring', name:'Thorn Ring', glyph:'♣', text:'Gain 2 Thorns permanently', on:'combat'},
 {id:'plating', name:'Plated Binding', glyph:'▦', text:'Gain 2 Plated permanently', on:'combat'},
 {id:'phoenixfeather', name:'Phoenix Feather', glyph:'❧', text:'Revive once at 50% HP', on:'death'},
 {id:'greed', name:'Greed Sigil', glyph:'$', text:'Elites drop a second relic choice of gold +60', on:'gold'},
 {id:'scholar', name:'Scholar’s Mark', glyph:'☰', text:'Card rewards offer 4 choices', on:'reward'},
 {id:'restful', name:'Restful Pillow', glyph:'☾', text:'Rest heals +15 extra', on:'rest'},
 {id:'merchant', name:'Merchant Seal', glyph:'⚖', text:'Shop prices -25%', on:'shop'},
 {id:'bloodstone', name:'Bloodstone', glyph:'♦', text:'Attacks heal 1 (once per turn)', on:'turn'},
 {id:'stormcell', name:'Storm Cell', glyph:'⚡', text:'Every 3rd card played: 6 damage to all foes', on:'play'},
 {id:'hourglass', name:'Hourglass', glyph:'⧗', text:'Turn 1: +2 Energy', on:'combat'},
 {id:'keyring', name:'Iron Keyring', glyph:'⚷', text:'Treasure rooms also grant 50 gold', on:'treasure'},
 {id:'ledgerend', name:'Last Page', glyph:'☠', text:'Bosses take 10% more damage', on:'passive'},
 {id:'cindervial', name:'Cinder Vial', glyph:'♨', text:'Start combat: 2 Burn to all foes', on:'combat'},
 {id:'warbanner', name:'War Banner', glyph:'⚑', text:'Start combat with 2 Dexterity', on:'combat'},
 {id:'goldtooth', name:'Gold Tooth', glyph:'◉', text:'Gain 60 gold immediately', on:'pickup'},
 {id:'ironwill', name:'Iron Will', glyph:'⬢', text:'No single hit deals more than 15 to you', on:'passive'},
 {id:'cardsharp', name:'Cardsharp’s Die', glyph:'⚄', text:'Every 4th card played: draw 1', on:'play'},
 {id:'souljar', name:'Soul Jar', glyph:'⚗', text:'Heal 1 extra when a foe dies', on:'kill'},
];
export const RELIC = Object.fromEntries(RELICS.map(r=>[r.id,r]));

export const POTIONS = [
 {id:'fire', name:'Fire Potion', glyph:'♨', text:'Deal 20 to a foe', kind:'dmg', n:20},
 {id:'blockp', name:'Block Potion', glyph:'⛨', text:'Gain 12 Block', kind:'block', n:12},
 {id:'healp', name:'Heal Potion', glyph:'♡', text:'Heal 15 HP', kind:'heal', n:15},
 {id:'energyp', name:'Energy Potion', glyph:'⚡', text:'Gain 2 Energy', kind:'energy', n:2},
 {id:'strp', name:'Strength Potion', glyph:'⚔', text:'Gain 3 Strength', kind:'str', n:3},
 {id:'poisonp', name:'Poison Potion', glyph:'☠', text:'Apply 8 Poison to all', kind:'poisonall', n:8},
 {id:'drawp', name:'Draw Potion', glyph:'☰', text:'Draw 3 cards', kind:'draw', n:3},
 {id:'ghostp', name:'Ghost Potion', glyph:'☾', text:'Intangible 1 turn', kind:'intangible', n:1},
 {id:'dexp', name:'Dexterity Potion', glyph:'♞', text:'Gain 3 Dexterity', kind:'dex', n:3},
 {id:'weakp', name:'Weakening Mist', glyph:'☁', text:'Apply 2 Weak to all foes', kind:'weakall', n:2},
];

export const EVENTS = [
 {name:'The Margin Shrine', text:'A shrine in the margin offers ink for blood.', a:'Offer 6 HP — gain a relic', b:'Pray — heal 10'},
 {name:'Forgotten Draft', text:'A discarded draft still hums with power.', a:'Take it — add a rare card, lose 4 HP', b:'Leave — gain 30 gold'},
 {name:'The Ink Well', text:'Black ink, perfectly still. Something glints below.', a:'Reach in — 50% relic, 50% lose 8 HP', b:'Drink — heal 14'},
 {name:'Wandering Scribe', text:'“A card for a card,” the scribe grins.', a:'Trade — remove a random card, gain a rare', b:'Buy ink — pay 40 gold, upgrade 2 cards'},
 {name:'Cinder Fountain', text:'Warm water over glowing coals.', a:'Bathe — heal to full, gain a Curse-like Strike', b:'Fill vial — gain a potion + 20 gold'},
 {name:'Sealed Door', text:'A door with no handle, only a price etched in ash.', a:'Pay 75 gold — gain a relic', b:'Force it — lose 10 HP, gain 90 gold'},
 {name:'The Auditor', text:'An auditor counts your pages, frowning.', a:'Bribe 50 gold — upgrade a card', b:'Argue — gain 2 Strength next combat, lose 5 HP'},
 {name:'Fallen Knight', text:'A knight’s ledger lies open beside the armour.', a:'Read it — draw power: add Omniscience', b:'Take purse — gain 70 gold'},
 {name:'Mirror Pool', text:'Your reflection holds a card you do not own.', a:'Reach — duplicate your best card', b:'Shatter — gain 40 gold, lose 3 HP'},
 {name:'Old Library', text:'Shelves of ledgers, one glowing faintly.', a:'Study — upgrade 2 random cards', b:'Rest among stacks — heal 18'},
 {name:'Gambling Imp', text:'“Double or nothing, ledger-child?”', a:'Bet 50 gold — 50% win 130', b:'Walk away — heal 5'},
 {name:'The Last Page', text:'A single blank page. Write anything.', a:'Write power — gain a relic, lose 8 Max HP', b:'Write wealth — gain 120 gold'},
 {name:'The Cartographer', text:'A cartographer sells maps of rooms that have not happened yet.', a:'Buy a map — pay 30 gold, upgrade a card', b:'Follow the signs — gain 45 gold'},
 {name:'Bell Tower', text:'A bronze bell hangs above the stair, humming with stored thunder.', a:'Ring it — gain a relic, lose 6 HP', b:'Rest below — heal 12'},
 {name:'Drowned Archive', text:'Shelves sink below black water. One shelf still glows.', a:'Dive — add a rare card and a potion', b:'Skim the surface — gain 55 gold'},
 {name:'Thorn Garden', text:'Roses grow through the margins, each thorn a tiny quill.', a:'Pick thorns — add Thorn Binding, heal 6', b:'Gather herbs — heal 16'},
];

export const ROOM_TYPES = {
  battle:{glyph:'⚔', name:'Battle', col:'#ff8a5a'},
  elite:{glyph:'♛', name:'Elite', col:'#ffd24f'},
  event:{glyph:'?', name:'Event', col:'#8affd1'},
  rest:{glyph:'♨', name:'Rest', col:'#7dd87d'},
  shop:{glyph:'◉', name:'Shop', col:'#ffb84f'},
  treasure:{glyph:'▣', name:'Treasure', col:'#ffe98a'},
  boss:{glyph:'☠', name:'BOSS', col:'#ff5a6a'},
  start:{glyph:'⚑', name:'Start', col:'#ffffff'},
};

export const STARTER_DECK = ['strike','strike','strike','strike','strike','guard','guard','guard','guard','jab','cleave','study'];
export const COUNTS = {cards:CARDS.length, foes:FOES.length, relics:RELICS.length, potions:POTIONS.length, events:EVENTS.length, acts:3, floors:45, modes:MODES.length};
