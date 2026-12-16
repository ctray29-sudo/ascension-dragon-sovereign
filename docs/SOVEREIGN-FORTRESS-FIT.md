# Sovereign lead: dressed character in the actual Obsidian Gate scene

**Integrated visual experiment, not approved art.** This branch combines the actual 3D Obsidian fortress and its movement lane, Olivia's more detailed skinned head/hair from Rocketbox, and the existing Lake of the Dawn dress, boots, shoulders and ornamentation. It replaces the Sentinel stand-in when loading this isolated build only. Neither existing private preview, saves nor gameplay changes. No purchase, Work or Codex.

The new head is aligned to the gown rig's moving head joint. Its own eyes and face still use native morph targets. The old face above the neck, eyes, brows, lashes, hairstyle and crown are hidden or clipped, leaving the donor's exposed arms mounted to its original gown rig. A physical textile/metal collar covers the join; this is a two-source fitting prototype, not a newly sculpted seamless body or genuine cloth simulation. This branch intentionally does not bring over the separate hair-tip test or anything from the shelved micro-expression pass.

## What was tested

Chromium/WebGL 2 rendered a waist-up portrait, full-body wardrobe view, blink and a stride with the same cloth, fortress geometry, dusk and physical torch lighting. The two visible head meshes expose live blink targets. About 217k triangles/84 draws for the portrait and 224k/89 for the full-body angle. These are specific renderer statistics, not iPad FPS or memory usage.

The result establishes a visible full-character direction and a real in-scene fantasy silhouette. The clothes retain a floor-length embroidered hem that folds around the steps, and shoulder geometry and neckline still read assembled under hard lighting. The face and arms do not yet read as a single higher-quality authored character. Do not ship this as a visual-acceptance pass. The next meaningful step is better unified full-character art with motion-friendly clothing, not another eye or hair polish pass.

## Source and test

- Gown rig: [Lake of the Dawn](https://github.com/ctray29-sudo/ascension-dragon-sovereign/tree/dcd0656ad70673f393a3171c85c7e6bd0c2d52a0/glen), CC0 MakeHuman/MRT Toigo dress base plus existing original project work. See its README for maps and provenance.
- Head: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) via [Avatar Studio conversion](https://github.com/memoriesrohit/avatar-studio/tree/2fd9ec82fbe1613d40ae38aadcca3f410725f740), MIT notice retained with the asset.
- Fortress: see [Obsidian Gate](OBSIDIAN-GATE-VISUAL.md).
- From `gloamwater/`, run `python3 stage-fort.py && python3 stage-sovereign.py` and serve statically. Use `?look=sentinel` to keep the old figure or `?look=rain` for the earlier alternative. The private QA command `mkdir -p captures; CHROMIUM_EXECUTABLE=/path/to/chromium python3 verify.py --stills-only` recreates four proof views. No models, textures or screenshots are duplicated in this commit.
