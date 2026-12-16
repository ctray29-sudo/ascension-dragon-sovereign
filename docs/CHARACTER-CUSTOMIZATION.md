# Character customization

All eight classes are available to male and female characters. Hero and all three pawns have independent appearance records, separate from class mastery and equipment. Customization is free and cosmetic.

## Editor
- Height: 145–203 cm initially; realistic proportions at all heights.
- Body: independent shoulder width, torso length, leg length, waist, hips, glute size and projection (independent of hip width), chest size, chest projection and chest shape (independent of torso width), arm and thigh size, muscle definition. Offer slim, toned, athletic, compact curvy and tall athletic starting presets, not locked body types. Avoid extreme anatomical distortion.
- Face: independent jaw, chin, cheekbones, nose, lips, eye shape and spacing, brow and face length.
- Skin tone, eye color, hair texture, length and color. Default designs avoid bangs and shaved sides; pixie cuts allowed.
- Preview front, side and back, rotate and zoom; reset individual sliders or entire appearance. Save separately per party member.
- Existing concept art may inspire optional presets; do not claim that artwork is a rigged model.

## Implementation
Use versioned appearance data with normalized slider values, validated on load. Keep appearance independent of combat stats and collision rules. Use compatible rigged base meshes, morph targets, height scaling and equipment fitting; test animation, clipping and silhouette at slider limits. Begin with a lightweight preview and profile on physical iPad Safari before expanding asset complexity. No paid assets or services without approval.

## Acceptance
Four independently editable characters; appearance survives reload and class changes; reset works; no invalid values; equipment fits tested body combinations; usable touch controls. Existing production save remains untouched. This is a design specification, not a completed model pipeline.
