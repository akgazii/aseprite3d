Aseprite3D

aseprite extension for making and animating low poly 3d models without leaving aseprite. the open sprite is the texture, you paint right on the model with aseprites own tools and export it as .glb or .obj.

its free and the whole thing is about 180 kb.

![desert eagle spin](screenshots/deagle.gif)

![lee-enfield toss](screenshots/enfield.gif)

![revolver animations](screenshots/revolver.gif)

![showcase](screenshots/showcase.gif)

![editor](screenshots/editor.png)

## new in 1.8

### 1. mirror modifier

model one half, the other half makes itself. Ctrl+M

![mirror modifier](screenshots/mirror.gif)

paint works the same way, paint one side and you get both.

![mirror painting](screenshots/paint.gif)

### 2. .glb import

textures and animations come with it. File > Import glTF

![glb import](screenshots/glb.gif)

### 3. groups and object list

hide, lock or move parts together. Ctrl+G makes a group, Shift+O opens the list

![groups](screenshots/groups.gif)

### 4. spline keys

select the keys, right click, Spline. the line is the way the gun goes, the editor doesnt draw it.

before, linear:

![linear keys](screenshots/spline_before.gif)

after, spline:

![spline keys](screenshots/spline.gif)

### 5. example model

File > Example Model: Gubor

![example model](screenshots/example.gif)

### 6. points and edges in the uv editor

![uv editor](screenshots/uv.gif)

### 7. four new languages

![](screenshots/flags/it.png) italian, ![](screenshots/flags/ru.png) russian, ![](screenshots/flags/ja.png) japanese, ![](screenshots/flags/ko.png) korean

![languages](screenshots/languages.gif)

### 8. libresprite version

same extension, same window. [how to install it](#libresprite)

![libresprite](screenshots/libresprite.gif)

## install

1. download [Aseprite3D.aseprite-extension](../../raw/main/Aseprite3D.aseprite-extension)
2. double click it, or in aseprite go to Edit > Preferences > Extensions > Add Extension and pick the file
3. restart aseprite
4. open a sprite (128x128 is good to start) and click View > Aseprite3D...

the first time you import or export aseprite asks for file permission, tick "give full trust to this script" and allow it.

its in 10 languages. to switch click the flags at the bottom left, or use the View menu.

| | |
|---|---|
| ![](screenshots/flags/en.png) | english |
| ![](screenshots/flags/tr.png) | turkish |
| ![](screenshots/flags/fr.png) | french |
| ![](screenshots/flags/es.png) | spanish |
| ![](screenshots/flags/de.png) | german |
| ![](screenshots/flags/it.png) | italian |
| ![](screenshots/flags/ru.png) | russian |
| ![](screenshots/flags/zh.png) | chinese |
| ![](screenshots/flags/ja.png) | japanese |
| ![](screenshots/flags/ko.png) | korean |

## what it does

- cube, cylinder, plane, cone, sphere, torus, or import your own .glb or .obj
- File > Example Model: Gubor opens a finished character with 4 animations to play with
- paint with pencil, spray, eraser, bucket etc, right on the model
- move / scale / rotate with handles, snaps to a grid
- edit mode with vertex, edge and face select, box select and loop select
- extrude, inset, bevel, loop cut, subdivide, merge, fill, bridge, separate, symmetrize
- object list with groups, hide and lock
- mirror modifier: model one half, the other half makes itself
- 3d cursor, x-ray, select more than one object
- tools on the left and shortcuts like blender, and you can change them
- animation: a timeline with frames and keys, parents, onion skin, as many animations per model as you want
- color panel on the right with your palette, a color picker and the paint tools
- uvs are made automatically and line up with the pixels
- mirror painting
- copy a part from one sprite and paste it in another, the paint comes with it
- the model is saved inside the sprite, and ctrl+z works on it too
- exports .glb with the model, texture and animations in one file
- exports .obj + .mtl + .png too, every object stays a separate part
- reference images: put a picture in the scene from the front, side or top and model over it
- uv editor: move, turn, flip or resize the pieces, the paint goes with them. or move single points and edges
- turning gif of your model, File > Export Turning GIF
- touchpad mode, and you can fly around with WASD

![mesh menu](screenshots/menu.png)

## animation

every object is a part, like a paper doll. there are no bones, but there is IK.

![timeline](screenshots/animation.png)

1. put the 3d cursor on the joint (Shift + right click), select the part, Animation > Origin to 3D Cursor. it turns around that point now
2. select the arms, legs and head, Shift click the body last, press Ctrl+P. they follow the body
3. press T to open the timeline, pick a frame, move or rotate parts with G and R. keys are made by themselves
4. Space plays it

turn on IK with Shift+I and move a hand or a foot, the two parts above it bend by themselves. the hand needs to be a child of the lower arm, and the lower arm a child of the upper arm.

drag keys to move them, right click a key for smooth / spline / linear / hold. for a walk, copy the pose with Ctrl+C, go to the middle frame and press Ctrl+Shift+V, it pastes it to the other side. parts need names like arm_left and arm_right for that. a looping animation goes back to the first pose by itself.

you can paint on frames too. paint on a later frame with Auto Key on and that frame gets its own texture (the pink keys), good for blinking eyes or a screen. painting on the first frame changes the model itself.

### export

File > Export glTF (.glb) puts everything in one file and it plays in blender, godot, three.js and so on. only the paint on frames is not in there, glb cant change textures over time.

### in unity

1. export the model as .obj and the animations with File > Export Animation
2. put [Aseprite3DAnim.cs](unity/Aseprite3DAnim.cs) in your project and add it to the model
3. drop the .json on it and call `Play("walk")`, or `Sample("reload", seconds)` if your code controls the time
4. put the _paint .png files in its "paint" list if you painted on frames, they are saved next to the .json

## keys

works like blender. press G, R or S and move the mouse, X / Y / Z locks it to an axis, or just type a number. click to confirm, right click or Esc to cancel.

- G move, R rotate, S scale, B paint, W select box
- Tab object / edit mode, 1 / 2 / 3 vertex, edge, face
- A select all, Alt+A none, Ctrl+I invert, L linked, Shift click to add, Alt click for a loop
- E extrude, I inset, Ctrl+B bevel, Ctrl+R loop cut (wheel for more cuts)
- M merge, F fill, P separate, X delete, H hide, Alt+H show
- Shift+D duplicate, Shift+A add, Ctrl+J join, F2 rename, Ctrl+C / Ctrl+V
- numpad 1 front, 3 right, 7 top (with Ctrl the other side), 5 perspective / ortho, Home frame all
- Ctrl+G group, Ctrl+Shift+G ungroup, Shift+L lock, Shift+O object list, Ctrl+M mirror modifier
- U unwrap, Shift+M mirror painting, Alt+Z x-ray, Ctrl+Space fullscreen
- T timeline, Space play, K or I insert key, left / right frame, up / down jump between keys
- arrow keys slide the view when the timeline is closed
- Shift+F fly around (WASD, Q / E down and up), Shift+U uv editor, Shift+I IK
- touchpad (turn it on in the View menu): two fingers turn, with Shift move, pinch or Ctrl zoom
- PageDown / PageUp: next and previous open file
- Ctrl+P set parent, Alt+P clear parent, Alt+R reset pose, Ctrl+Shift+V paste pose flipped
- middle or right mouse: orbit, with Shift: pan, with Ctrl or the wheel: zoom
- right click: menu, Shift + right click: put the 3d cursor

you can change all of them in File > Keyboard Shortcuts.

![shortcuts](screenshots/shortcuts.png)

click a side of the cube at the top right to look from that side.

only tested on aseprite 1.3.8 on windows.

if you change the code, `python build.py` makes the extension file again.

## libresprite

there is a version for [libresprite](https://github.com/LibreSprite/LibreSprite) 1.3 in the [libresprite](libresprite) folder. same window, same menus, same languages: its made from the same code as the aseprite one.

1. in libresprite click Scripts > Open Folder, put `aseprite3d.js` and the `aseprite3d` folder in there, then click Scripts > Rescan scripts
2. open a sprite and click Scripts > aseprite3d
3. click the white dot once, it needs that to know where the mouse is

whats different:

- you paint with the pencil, eraser, bucket and eyedropper of the 3d window, not with libresprites own tools
- undo is Z or the button in the window. ctrl+z reaches libresprite too
- it opens as big as libresprites window. if you changed that since last time it asks for the white dot twice. Window Size under the picture switches to small pixels or a small window
- the model is saved by itself as `<sprite name>.a3d`, in the folder that has the scripts folder in it. exports go there too, and .obj files you want to import have to be there
- it cant import .glb, and its slower than in aseprite

`build.py` makes `aseprite3d.js` again after the lua code changes.

## license

[MIT + Commons Clause](LICENSE). use it, change it and share it for free, just keep my name and the license in there. you cant sell it. if you want to sell it, write me on discord first and we agree on a share.

what you make with it is yours, you can sell your models and games. the chinese, japanese, korean and russian letters have their own license, [OFL](ext/src/OFL.txt).

made by akgazi, discord: akgazii
