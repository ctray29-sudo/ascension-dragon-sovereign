# ASCENSION overhaul roadmap

Design references: WORLD-PROGRESSION.md, CLASS-COMBAT-DESIGN.md, CHARACTER-CUSTOMIZATION.md. Latest approved hybrid equipment design supersedes earlier crafting-only direction.

1. Core engine: evaluate 3D browser rendering on iPad; movement, camera, landscape touch controls.
2. Character creation: hero and three customizable pawns, rigged meshes and morphs; start with minimal functional assets.
3. Combat: implement one class and pawn AI first, then expand to eight base classes; manual, assisted, full auto share rules.
4. Vertical slice: one town, wilderness, dungeon and boss. Target sustained 30 FPS on physical 10th-generation iPad; verify saves, controls and stability. No production merge until validated.
5. Progression: hybrid equipment, crafting, earned summons, mastery, flexible class evolution, dragon companions.
6. Expansion: regions, story Rise of the Sovereign, mounts, flight, aerial combat, hybrid infinite endgame. Flight gated on device performance.

## Next playable milestones (approved direction)

These are four new milestones, separate from the existing current-preview progress bar. They are targets, not completed features. Use the private Vale and actual gameplay screenshots or clips as evidence, not a separate character gallery.

1. **Presentable high-fantasy visuals.** Use Aion 2 and Dragon’s Dogma as art direction, not a promise of matching their detail. Improve character silhouettes, fitted armor and robes, faces/hair and lighting in the actual Vale. First finish the Ranger and Warden visual pass; then verify all four characters are recognizable at gameplay distance and that outfits hold together while idle, walking, attacking and dodging. Retain independent customization goals and the iPad performance target.
2. **Distinct skills and readable, flashy combos.** Add timed skill chains with visible starts, hits and finishes, not repeated basic swings. First get two mechanically distinct combo chains working in the same encounter. Then show that each pawn uses a recognizable role skill on its own. Manual and Auto use the same cooldowns and hit rules. Verify touch activation, hit feedback, readable effects at reduced quality, damage/interrupt behavior, and that Auto never takes steering away from the player.
3. **Distinct bosses.** Start by rebuilding one existing dragon’s silhouette, animations, and one unmistakable telegraphed attack or phase. Verify the fight in Manual and Auto, with a fair dodge window and the existing rematch and save behavior. After that proof, apply different silhouettes and mechanics to the other bosses rather than recoloring the same model.

4. **Reference-quality character close-up.** Match the art direction in the three supplied references with one original playable character: believable adult facial proportions, individually styled hair, shaped armor or drapery, and lighting that separates leather, cloth and metal. Start with the dark leather-and-fur Dragonbound. Capture front, three-quarter and moving views from the actual game for side-by-side visual review, without bundling reference images or using a standalone illustration as proof. Give the same character a lighter combat version that retains its silhouette, and verify movement, outfit fit and appearance on the target iPad before expanding. This is a distinct close-up quality target, not an exact copy, a claim of photorealism, or a substitute for the broader world-visual milestone.

Keep scope contained by validating one polished encounter before rolling these patterns across the Vale. Bring the existing iPad acceptance check forward before calling a build release-ready.

Execution: use bounded direct Dot batches, no Codex or ChatGPT Work delegation without Tre’s explicit permission, no paid services or assets, preserve main and existing saves. Follow VALE-OPERATIONS.md for verification. Keep process work to at most 10% of development effort. Report tested outcomes, not progress guesses.
