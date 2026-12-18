# Tinybox gift box

![Sculta render of the closed box](gift-box.png)

The closed assembly measures **210.8 × 180.8 × 157.86 mm** including the ribbon. These are design dimensions for the animation. They do not specify the size of any product or packaging offered for sale.

## Web and CAD

- `gift-box.sculta` is the editable Sculta-Pipe source. The origin is at the bottom centre. Front faces −Y and up is +Z.
- `gift-box.glb` contains 19 meshes, 16,616 indexed triangles and five materials. The public copy uses the same geometry. Sculta exports metres with +Y up and +Z facing the viewer.
- Animate the top-level `Lid` group. Its pivot sits 92 mm above the floor. Lift it straight up at least 30 mm before tilting. The satin bow, folded straps and gold edge move with the lid.
- The `Print1`, `Print2` and `Print3` groups pivot at each card's centre. For a 70 mm square photo, place a plane at the group's local position `(0, 0.0006, -0.010)` in metres, rotated −90° about X. The cards ship blank so the site can provide approved imagery.
- `gift-box.step` contains 19 closed solids in millimetres. `gift-box.svg` shows the external dimensions and four views. The custom preview angle is stored in `camera.json`.

## Printing

Split `gift-box.stl` into seven objects in a slicer before arranging them on the printer bed. The largest footprint is the **210.8 × 180.8 mm** lid. The full layout spans 428.8 × 457.5 mm.

The print variant integrates the lining and side bands into the body. It uses a thicker removable insert, 1.4 mm card blanks and recessed lines on the lid so it can print flat. The bow is a separate part with overhangs. Plan supports for its loops and tails, then attach its flat centre to the lid. Turn the insert over and place it inside the box with the flat face up. The lid allows 1 mm of clearance on each side.

Sculta's strict assembly and print checks passed. The exported meshes were reimported to verify watertightness, winding and manifold edges. No physical print or fit test has been performed.

## Rebuild with Sculta 0.4.7

Run in this directory.

```sh
sculta eval --strict --critique --scene --out gift-box.glb,gift-box.step --draw gift-box.svg gift-box.sculta
sed -i 's/PART: sculta_scene/Tinybox gift box/' gift-box.svg
sculta render --scene --camera camera.json --out gift-box.png gift-box.sculta
cat gift-box.sculta print-layout.sculta | sculta eval --strict --critique --profile print --scene --out gift-box.stl -
sculta inspect --unit mm gift-box.stl
sculta inspect --unit mm gift-box.glb
```

After visual review, copy the new GLB to `../../public/models/gift-box.glb`.
