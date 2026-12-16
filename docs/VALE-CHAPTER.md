# Vale of Embers: first integrated chapter

Play the development build at `valley/combat.html` from a local static server. Start at Emberwatch with four characters. Follow the valley trail to the Ash Wyrmling, Cinder Drake and Vhalar at the Sun Gate, then Ashfang just beyond the gate and Nightshear south of Emberwatch. Returning players keep all progress: an existing three-win checkpoint opens Ashfang. The camp button heals the party and resets only the active encounter; defeated encounters stay cleared. Forge a ward at camp with earned gold. Vhalar awards the Embercrest; Nightshear awards the Hollow Crown. These relics are currently victory rewards, not equippable items.

Cycle Manual, Assist and Auto in battle. Manual leaves the hero's attacks to the player. Assist uses basic attacks if in range. Auto closes distance once engaged, times a dodge in place for dragonfire, attacks and uses Dragon Form; movement input takes priority. Exploration remains manual. A red ring and text warn of dragonfire. The HUD names the next boss and gives its direction and distance. A diamond label marks a boss in view, and the preview marks the five-boss build at the top. Dodge close to impact or leave its range. Existing companions attack and heal; independent skill trees and full AI personalities are not implemented.

The chapter uses a separate versioned checkpoint. It never reads or writes the production save. Malformed, newer or unavailable storage stays untouched and exposes a session-only message. Camp upgrades and victories are checkpointed, not mid-fight health or position. The original entry point and production publishing configuration are unchanged.

## Evidence

- Six Node tests: rewards, duplicate victory protection, upgrade gates, reload, malformed/newer saves and unavailable storage. Eleven existing game tests also passed.
- Chromium 158 headless functional smoke: boot on a disposable origin, move into encounter range, confirm a manual strike damages the enemy, cycle control modes, verify Auto does not shove the hero backward during the telegraph, clear all five encounters, continue from the three-win checkpoint in Auto, forge a ward, reload, and confirm legacy storage is unchanged. Responsive Dodge control checked at 844×390. The harness renders only its initial frames and steps simulation thereafter; this is not an FPS benchmark and is not proof of real-device touch ergonomics.
- Physical iPad Safari, sustained frame pacing, thermal behavior, production migration and full end-to-end manual encounter balancing are unverified. Character and dragon meshes are temporary procedural art. There is no new production release.

## Next bounded batch (estimated 20–25 active minutes)

Prioritize one better-looking rigged character in the playable Vale, not a new gallery. Reuse existing licensed models and assets, verify dress/armor fit and walking or combat motion before templating the rest of the party. No purchases. Keep independent loadouts, full customization and class evolution open. Do not request another physical-device test until there is a cohesive build worth testing.
