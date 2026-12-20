Aseprite3D

aseprite extension for making low poly 3d models without leaving aseprite. the open sprite is the texture, you paint right on the model with aseprites own tools and export it as .obj.

![editor](screenshots/editor.png)

## install

1. download [Aseprite3D.aseprite-extension](../../raw/main/Aseprite3D.aseprite-extension)
2. double click it, or in aseprite go to Edit > Preferences > Extensions > Add Extension and pick the file
3. restart aseprite
4. open a sprite (128x128 is good to start) and click View > Aseprite3D...

the first time you import or export aseprite asks for file permission, tick "give full trust to this script" and allow it.

to switch between english and turkish click the flags at the bottom left, or use the View menu.

## what it does

- cube, cylinder, plane, cone, sphere, torus, or import your own .obj
- paint with pencil, spray, eraser, bucket etc, right on the model
- move / scale / rotate with handles, snaps to a grid
- edit mode with vertex, edge and face select, box select and loop select
- extrude, inset, bevel, loop cut, subdivide, merge, fill, bridge, separate, symmetrize
- 3d cursor, x-ray, hide, select more than one object
- tools on the left and shortcuts like blender, and you can change them
- uvs are made automatically and line up with the pixels
- mirror painting
- copy a part from one sprite and paste it in another, the paint comes with it
- the model is saved inside the sprite, and ctrl+z works on it too
- exports .obj + .mtl + .png, every object stays a separate part

![mesh menu](screenshots/menu.png)

## keys

works like blender. press G, R or S and move the mouse, X / Y / Z locks it to an axis, or just type a number. click to confirm, right click or Esc to cancel.

- G move, R rotate, S scale, B paint, W select box
- Tab object / edit mode, 1 / 2 / 3 vertex, edge, face
- A select all, Alt+A none, Ctrl+I invert, L linked, Shift click to add, Alt click for a loop
- E extrude, I inset, Ctrl+B bevel, Ctrl+R loop cut (wheel for more cuts)
- M merge, F fill, P separate, X delete, H hide, Alt+H show
- Shift+D duplicate, Shift+A add, Ctrl+J join, F2 rename, Ctrl+C / Ctrl+V
- numpad 1 front, 3 right, 7 top (with Ctrl the other side), 5 perspective / ortho, Home frame all
- U unwrap, Shift+M mirror, Alt+Z x-ray, Ctrl+Space fullscreen
- middle or right mouse: orbit, with Shift: pan, with Ctrl or the wheel: zoom
- right click: menu, Shift + right click: put the 3d cursor

you can change all of them in File > Keyboard Shortcuts.

![shortcuts](screenshots/shortcuts.png)

click a side of the cube at the top right to look from that side.

only tested on aseprite 1.3.8 on windows.

if you change the code, `python build.py` makes the extension file again.

made by akgazi, discord: akgazii
