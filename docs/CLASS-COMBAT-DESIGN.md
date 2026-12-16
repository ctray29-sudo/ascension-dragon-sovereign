# ASCENSION class combat design
Proposed balance specification, not implemented. All classes available to either sex. Four-member party: hero, permanent main pawn, two additional pawns. Class switching outside combat preserves appearance and class mastery.

| Class | Resource | Four active abilities | Passive | Ultimate |
|---|---|---|---|---|
| Vanguard | Guard | Shield Bash; Intercept; Rally; Riposte | Perfect blocks build guard | Unbreakable Bastion: protect nearby allies |
| Strider | Momentum | Twin Slash; Vault; Blade Flurry; Backstab | Consecutive dodges and hits build momentum | Thousand Cuts: rapid targeted strikes |
| Ranger | Focus | Piercing Arrow; Pinning Shot; Volley; Retreat Shot | Weak-point hits restore focus | Starfall: targeted arrow barrage |
| Arcanist | Mana | Ember Lance; Frost Prison; Chain Lightning; Blink | Alternating elements grants resonance | Elemental Convergence: combined area spell |
| Warden | Grace | Mend; Sanctuary; Cleanse; Spirit Bolt | Effective healing builds grace | Dawn Covenant: group heal and temporary ward |
| Reaver | Rage | Cleave; Earthbreaker; Charge; War Cry | Staggering enemies builds rage | Worldsplitter: massive stagger strike |
| Dragonbound | Dragon bond | Claw Strike; Dragon Assault; Wing Guard; Flame Breath | Coordinated hits build bond | Dragon Form: temporary partial transformation |
| Bloodforged | Blood fury | Greatsword; Blood Sacrifice; Sanguine Drain; Crimson Guard | Lifesteal and health expenditure build fury | Berserk: temporary damage and lifesteal boost |

## Pawn decision rules
Evaluate survival, ally danger, target distance, resource, cooldown and target vulnerability before choosing an action. Avoid hazards and maintain class-appropriate distance. Follow hero when no target is available. Never spend resources on unavailable targets. Do not grant AI hidden damage or resource advantages.
- Vanguard: intercept threats to fragile allies; block telegraphed attacks.
- Strider: flank, dodge, exploit openings.
- Ranger: maintain range and prioritize exposed weak points.
- Arcanist: exploit elemental weaknesses; avoid interruption.
- Warden: prioritize critically injured allies, cleanse harmful effects, avoid overhealing.
- Reaver: prioritize staggerable targets and grouped enemies.
- Dragonbound: coordinate dragon and hero attacks; reserve transformation for sustained combat.
- Bloodforged: avoid health-cost abilities below 55% HP initially; recover with lifesteal. Never sacrifice lethal HP.
Player-selectable pawn tendencies: aggressive, balanced, protective, supportive. Manual hero control and autoplay share identical combat rules.

## Initial tuning and acceptance gates
Provisional cooldowns: basic 0.5–1.2 seconds, mobility 4–8 seconds, specials 6–15 seconds. Ultimates use class resources; no paid combat advantages. Tune against real-time encounter tests rather than assuming balance. Validate resource bounds, death/revival, targeting, cooldowns, four-member autonomy, class switching and save compatibility. Keep main branch untouched until tested. Visual customization requires a separate model pipeline.

## Approved flexible class evolution
Unlock both specializations per base class through mastery; switch freely outside combat, preserving independent mastery, appearance and equipment inventory. Applies to hero and all three pawns. No permanent choices or class fusion in current scope.

| Base | Evolution A | Evolution B |
|---|---|---|
| Vanguard | Divine Sentinel | Dread Knight |
| Strider | Phantom Blade | Storm Dancer |
| Ranger | Celestial Archer | Beastmaster |
| Arcanist | Gravity Sovereign | Chronomancer |
| Warden | Seraph | Soul Weaver |
| Reaver | Titan Shaper | Worldbreaker |
| Dragonbound | Dragon Monarch | Eclipse Drake |
| Bloodforged | Crimson Emperor | Abyssal Berserker |

24 planned classes including eight base classes. Unlock thresholds, advanced ability kits and balance remain provisional. Not implemented.
