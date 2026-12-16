# Authored head screen 007

**Decision: Olivia is the strongest openly licensed candidate for a further character test. No candidate has passed the user's final visual gate.** Stop polishing the prior Vitruvian hair-card conversion. No character or game release changed.

## Actual browser results

Three [Avatar Studio conversions pinned at 2fd9ec82](https://github.com/memoriesrohit/avatar-studio/tree/2fd9ec82fbe1613d40ae38aadcca3f410725f740) from the [Microsoft Rocketbox library](https://github.com/microsoft/Microsoft-Rocketbox) are MIT per the source and conversion notices (retain notices with any redistribution). All three rendered in Chromium/WebGL 2, with frontal, profile and turned blink captures. Their open and closed eyelids were visually checked; each uses four mesh groups with 52 shared expression controls. The delivered files contain thirteen clips including Walk, but that clip was not playable-tested in this run.

| Candidate | GLB (bytes) / indexed triangles | Close-up result |
|---|---:|---|
| Aisha f014 | 12,651,176 / 17,127 | Eyes track the authored face shape, but the scalp silhouette has large reflective hard shells from the side. |
| Mei f003 | 13,817,888 / 21,797 | Lashes and closing lids are readable. Broad dark hair strips and relatively flat forehead shading fall short. |
| Olivia f018 | 13,332,100 / 23,404 | Best combination: individual-looking locks visible in profile, clear brows, eye contours and blink. Front has an overly intense stare and skin reads baked at close range; ordinary clothing does not establish fantasy suitability. Keep as a candidate, not a release. |

Triangle counts above are whole-file indexed counts, including alternatives not visible in a given portrait. They are not a mobile runtime performance result.

## Private production-quality benchmark and licensing gate

[Ten24/3D Scan Store](https://www.3dscanstore.com/blog/Free-3D-Head-Model) explicitly offers its demo for personal use only. Used the public download locally to inspect the authored blend (autoexec disabled) and privately render a neutral comparison. The test retained the head, brows, lashes and eyeballs and used reduced face color and iris textures. No full vendor shading, facial rig, or license for this game is claimed. The 279,710-triangle diagnostic clarified the physical eye and soft anatomy target; it is not a production candidate or iPad recommendation. No vendor asset, derived file or screenshots are committed or shared.

[Eisko Louise](https://eisko.com/louise/) is evaluation with CC BY-NC-ND and not a production route. [Digital Reality Lab's rigged female sample](https://www.digitalrealitylab.com/sample-model/) is advertised for games with credit, but the official download flow asks for form information; no submission. Asset contents and redistribution terms not verified. No private references or user contact information were submitted.

## Reproduce the openly licensed comparison

Stage the Three.js QA runtime as in screen 001. From the pinned Avatar Studio tree stage `models/{aisha_formal,mei_casual,olivia_smart}.glb` as `candidates/rocket-<name>.glb`. Run `mkdir -p rocket-review; CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B rocket-review.py`. Optional local benchmark mode requires separately authorized personal-use files and is not needed for the Rocketbox run.

Next: test whether Olivia's authored hair, face and facial controls hold up during idle, turn and walk before replacing or authoring dress. Protect the original builds, no spend, no Codex or Work, and no gameplay changes.
