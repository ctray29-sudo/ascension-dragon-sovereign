# Olivia motion screen 008

**Decision: retain Olivia as an animated visual candidate, not an accepted player character.** The face stayed readable when turning and blinking, and the authored gait ran on the real rig. The scalp silhouette held in the sampled turns, but the loose ends mostly followed the head/upper body instead of swinging on their own. Static eyes were still intense and facial surface detail lagged the references. No fantasy outfit, playable integration or physical iPad test performed.

## Verified in WebGL 2

Source: [Avatar Studio conversion at 2fd9ec82](https://github.com/memoriesrohit/avatar-studio/tree/2fd9ec82fbe1613d40ae38aadcca3f410725f740) from Microsoft's Rocketbox library (MIT; retain the upstream notice on any redistribution). Olivia GLB SHA-256 `fbb6e8319d4a6eb04f152b6d51fc10870222490ed78ceb67d63ab2e2425097f5`. The diagnostic isolates one authored outfit. Hidden alternatives are stored in the GLB and initially overlapped when the file was loaded raw; selecting Body/Hair/Outfit_formal/Shoes/Skin_formal removes that artifact. This is test setup, not a new wardrobe or an asset edit.

- 15.53-second Idle and 1.20-second Walk played through the original Three.js AnimationMixer, including a 50/50 blended pose. Walk phases 0.12 and 0.62 moved the left and right foot joints by 0.307 and 1.162 scene units and the hips along Z from -1.292 to -0.582. The clip contains translation; gameplay integration would need to decide how to handle root motion to avoid double movement.
- Sampled a walk cycle while combining body yaw, head turn and a separate blink. All eight eyelid channels hit the requested 0.90 at the controlled blink. Inspected seven key renders plus a 20-frame close-up sequence from Chromium. No shader or browser errors. This is sampled animation, not frame-rate certification or motion-control QA on iPad.
- The glTF has a mesh called `Hair`, not a movable hair joint. Its hair material deformed slightly (844 skin-vertex samples in head-local coordinates, mean 0.00576 scene units and max 0.02242 between mid-walk poses); that is ordinary skinning, not separate hair motion. No independently keyed hair tracks were present in Walk. Do not count this as an animated groom.

Next isolated test: whether genuinely separate hair-end motion can be added without disturbing scalp fit, hairline, or blink. Keep wardrobe out until the close-up and motion gate pass. No source assets/captures in this Git commit; no spending, Codex, Work, live build changes or gameplay changes.

To reproduce: stage Olivia as in [screen 007](AUTHORED-HEAD-SCREEN-007.md), create `olivia-motion/`, run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B olivia-motion.py --strip`.
