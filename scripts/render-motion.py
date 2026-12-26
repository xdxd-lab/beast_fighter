"""由專案原始母檔離線渲染戰鬥姿勢。從專案根目錄執行。

Python 3.11 / bpy 4.5.3 / numpy 1.26.4 / Pillow 13.0.0
python scripts/render-motion.py .qa/motion
輸出 PNG 與 motion-*.json 供檢視，確認後只複製六個 JSON 到 assets/pilot/packs/。
會在此 Python 行程中開啟母檔，停用內嵌腳本，不會儲存或改寫母檔。
"""

import argparse
import base64
import io
import json
import math
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector
from PIL import Image

SOURCE = Path("docs/arena-cinematics/snow-arena/original/snow-arena-original.blend")
FIGHTERS = ("bear", "elephant", "panda", "hummingbird", "orca", "jelly")
GROUPS = ("波洛", "坦波", "糰糰", "啾槌", "歐洛", "璃璃")


def init(s):
    bpy.context.window.scene = s

    def show(c):
        c.exclude = False
        c.hide_viewport = False
        c.collection.hide_viewport = False
        c.collection.hide_render = False
        for k in c.children:
            show(k)

    show(bpy.context.view_layer.layer_collection)
    for o in s.objects:
        o.hide_viewport = False
        o.hide_set(False)
    bpy.context.view_layer.update()
    s.render.resolution_x = s.render.resolution_y = 352
    s.render.resolution_percentage = 100
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.render.threads_mode = "FIXED"
    s.render.threads = 4
    s.cycles.samples = 32
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 4


def render(directory, s, i, name, angle, scale, z, x):
    for j, g in enumerate(s.collection.children):
        for o in list(g.all_objects):
            if o.type in ("CURVE", "MESH"):
                o.hide_render = i != j
    a = math.radians(angle)
    cam = s.camera
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = scale
    aim = Vector((x, 0, z))
    cam.location = aim + Vector((-13 * math.sin(a), -13 * math.cos(a), 1.85))
    cam.rotation_euler = (aim - cam.location).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = str(directory / (name + ".png"))
    bpy.ops.render.render(write_still=True, scene=s.name)


def joint(pivot, rotation, shift=(0, 0, 0), scale=(1, 1, 1)):
    p = Vector(pivot)
    r = Euler(tuple(map(math.radians, rotation))).to_matrix().to_4x4()
    return (
        Matrix.Translation(p + Vector(shift))
        @ r
        @ Matrix.Diagonal((*scale, 1))
        @ Matrix.Translation(-p)
    )


def ending(move, idx, kind):
    win = kind == "victory"
    down = kind == "down"
    # Eyelids: compress the modeled eye assemblies, keeping the colored face patches.
    if not win:
        eyes = [
            "眼｜總成",
            "坦波｜右眼,坦波｜左眼",
            "左眼,右眼,左慵懶,右慵懶",
            "左亮圓,右亮圓,左眼神,右眼神",
            "歐洛｜左亮黑,歐洛｜右亮黑,歐洛｜左墨色,歐洛｜右墨色,歐洛｜左眼,歐洛｜右眼",
            "左眼｜,右眼｜",
        ][idx]
        move(
            eyes,
            (0, 0, [2.07, 2.17, 2.05, 2.12, 2.04, 1.99][idx]),
            (0, 0, 0),
            (0, 0, 0),
            (1, 1, 0.105 if down else 0.25),
        )

    def act(names, point, victory, stagger, fallen):
        move(names, point, *(victory if win else fallen if down else stagger))

    if idx == 0:
        act(
            "法帽｜",
            (0.18, 0, 2.72),
            ((0, 0, -5),),
            ((0, -26, 12), (-0.19, -0.01, 0.34)),
            ((28, -12, 5), (-0.15, -0.64, -0.37), (1.31, 1.31, 1.31)),
        )
        act(
            "頭｜,法帽｜",
            (0, 0, 1.45),
            ((-7, -5, -12),),
            ((-3, -7, 0),),
            ((16, -12, -10),),
        )
        act(
            "爐心法杖｜",
            (1, -0.31, 1.08),
            ((4, 17, 7),),
            ((-8, 55, 0),),
            ((25, 80, 8), (-0.35, -0.31, -0.68)),
        )
        act(
            "左袖,左爪,爐心法杖｜",
            (0.47, 0, 1.03),
            ((-10, -24, 0), (0, -0.13, 0.30)),
            ((24, -18, 0),),
            ((0, 0, 0),),
        )
        act(
            "右袖,右爪",
            (-0.56, 0, 1.12),
            ((-108, 0, 5),),
            ((-29, 46, 0),),
            ((-6, -20, 0),),
        )
        if down:
            move(
                "爐心・",
                (1.15, -0.4, 1.67),
                (0, 0, 0),
                (0, 0, 0),
                (0.0001, 0.0001, 0.0001),
            )
            move("腳｜", (0, 0, 0.47), (-45, 0, 0), (0, -0.22, 0.11))
        act(
            "波洛｜",
            (0, 0, 0.45),
            ((0, -3, -9),),
            ((1, -10, 0),),
            ((0, 0, -9), (0, 0, -0.15)),
        )
    elif idx == 1:
        act(
            "象鼻｜,鼻端水砲｜",
            (0, -0.66, 1.89),
            ((-82, -6, -2),),
            ((27, 12, 0),),
            ((65, 14, 1),),
        )
        for sign, side in [(-1, "右"), (1, "左")]:
            ear = ",".join(
                "坦波｜" + side + x for x in ["大耳", "扇形", "內耳", "耳翼"]
            )
            arm = ",".join(
                "坦波｜" + side + x for x in ["手臂", "肩護", "握拳", "掌背"]
            )
            act(
                ear,
                (0.54 * sign, 0, 2),
                ((0, -24 * sign, 18 * sign),),
                ((0, 22 * sign, -18 * sign),),
                ((0, 38 * sign, -55 * sign), (0, -0.24, -0.08)),
            )
            act(
                arm,
                (0.55 * sign, 0, 1.34),
                ((-99, 8 * sign, 0),),
                ((-31, 0, 0),),
                ((14, 0, 0),),
            )
        if down:
            move("腳｜", (0, 0, 0.67), (-54, 0, 0), (0, -0.2, 0.08))
        act(
            "坦波｜總成",
            (0, 0, 0.75),
            ((-5, 0, 4),),
            ((5, -5, 0),),
            ((7, -5, 1), (0, 0, -0.15)),
        )
    elif idx == 2:
        act(
            "竹葉刃｜", (0.83, -0.55, 0.91), ((0, 39, 0),), ((0, 38, 0),), ((0, 11, 0),)
        )
        act(
            "竹葉刃｜,持竹的右臂,右握竹掌",
            (0.54, 0, 1.3),
            ((-63, -29, 4),),
            ((-32, -25, 0),),
            ((18, -26, 1),),
        )
        act(
            "垂放的左臂",
            (-0.58, -0.06, 1.22),
            ((-62, 0, 38),),
            ((-20, 53, 0),),
            ((-8, 5, 0),),
        )
        act("頭｜", (0, 0, 1.46), ((4, -9, 2),), ((4, 13, -7),), ((0, 0, -16),))
        act(
            "糰糰｜",
            (0, 0, 1.3),
            ((0, -3, -9),),
            ((-2, -23, -10), (0, 0, 0.20)),
            ((-7, -86, 0), (0, 0, -0.38)),
        )
    elif idx == 3:
        act(
            "巨槌｜",
            (0.63, -0.32, 1.14),
            ((-21, -7, 6),),
            ((-12, 83, 13),),
            ((0, 87, 5), (-0.47, -0.31, -0.67)),
        )
        act(
            "右持槌翼,右主飛羽,握槌護帶,握槌的翼尖",
            (0.12, 0, 1.36),
            ((0, -18, 3),),
            ((-21, 12, 0),),
            ((0, 36, 0),),
        )
        act(
            "左翼,左主飛羽",
            (-0.6, 0, 1.41),
            ((-12, 37, 18),),
            ((0, 38, -7),),
            ((0, -48, -16),),
        )
        if win:
            move("巨槌｜", (0.12, 0, 1.36), (0, -18, 3))
        if down:
            move("身體｜,頭｜", (-0.26, 0, 1.35), (51, 43, -15), (0.01, 0.06, -0.55))
        elif not win:
            move("啾槌｜", (-0.26, 0, 1.34), (8, -11, 0))
    elif idx == 4:
        act(
            "右胸鰭｜",
            (-0.38, 0, 1.45),
            ((-17, 76, 12),),
            ((14, 33, 0),),
            ((0, -20, 0),),
        )
        act(
            "潮汐里拉琴｜,左胸鰭｜",
            (0.38, 0, 1.35),
            ((-22, -4, -8),),
            ((-21, -15, 0),),
            ((0, -14, 0),),
        )
        act(
            "頭｜,背鰭｜",
            (0, 0, 1.46),
            ((-14, 0, -13),),
            ((16, -9, 5),),
            ((0, -9, -20),),
        )
        act(
            "歐洛｜總成",
            (0, 0, 1.32),
            ((0, 4, -5),),
            ((6, -15, 0),),
            ((-5, -78, 0), (0, 0, -0.32)),
        )
    elif idx == 5:
        for sign, side in [(-1, "右"), (1, "左")]:
            for dist, part in [(0.73, "外"), (0.4, "內"), (0.46, "後")]:
                name = "觸手｜" + part + side
                act(
                    name,
                    (dist * sign, 0, 1.38),
                    ((0, (-102 if part == "外" else -23) * sign, 0),),
                    ((12, -20 * sign, 0),),
                    ((0, 18 * sign, 0),),
                )
        if down:
            move("觸手｜", (0, 0, 1.37), (0, 0, 0), (0, 0, 0), (0.91, 0.92, 0.36))
        act(
            "璃璃｜",
            (0, 0, 1.37),
            ((-6, -7, -12), (0, 0, 0.19)),
            ((8, -15, 0),),
            ((10, 6, -8), (0, 0, -0.75), (1.18, 1.14, 0.74)),
        )


def falling(move, idx, kind):
    """Interpolate the rig at its pivots, with follow-through on loose parts."""
    # Body progress for the two in-betweens. The hammer drops ahead of the
    # wings, while the hat, ears, fins and tentacles trail the centre of mass.
    first = kind == "fall1"
    t = [(0.32, 0.73), (0.25, 0.65), (0.30, 0.68),
         (0.22, 0.62), (0.29, 0.66), (0.36, 0.74)][idx][0 if first else 1]
    joints = {}

    def collect(slot):
        def record(names, pivot, rotation, shift=(0, 0, 0), scale=(1, 1, 1)):
            pair = joints.setdefault((names, pivot), [None, None])
            pair[slot] = (rotation, shift, scale)
        return record

    ending(collect(0), idx, "stagger")
    ending(collect(1), idx, "down")
    # Apply child joints before the whole-body rotation, even for joints
    # (feet and bell compression) that exist only in the final pose.
    roots = ("波洛｜", "坦波｜總成", "糰糰｜", "啾槌｜", "歐洛｜總成", "璃璃｜")
    identity = ((0, 0, 0), (0, 0, 0), (1, 1, 1))
    for names, pivot in sorted(joints, key=lambda k: k[0] == roots[idx]):
        # The flame is parented to the staff. Extinguish it on landing only:
        # scaling it in world space mid-fall would detach it from the tip.
        if names == "爐心・":
            continue
        a, b = joints[names, pivot]
        u = t
        if names.startswith(("法帽", "坦波｜右大耳", "坦波｜左大耳", "左翼", "右胸鰭", "觸手｜外")):
            u -= 0.12
        elif names.startswith(("巨槌", "腳｜", "爐心法杖")):
            u += 0.14
        rotation, shift, scale = [
            Vector(start).lerp(Vector(end), u)
            for start, end in zip(a or identity, b or identity)
        ]
        if names == roots[idx]:
            arc = 4 * t * (1 - t)
            shift.z += arc * (0.035, 0.025, 0.095, 0.08, 0.10, 0.07)[idx]
            rotation.y -= arc * (7, 5, 0, 0, 0, 4)[idx]
        move(names, pivot, rotation, shift, scale)


def pose(group, idx, kind):
    # Match meshes and their ancestors, with each local joint applied once.
    obs = list(group.all_objects)
    original = {o: o.matrix_world.copy() for o in obs if o.type in ("MESH", "CURVE")}
    transforms = {o: Matrix.Identity(4) for o in original}

    def move(names, *args):
        mat = joint(*args)
        for o in original:
            cur = o
            while cur:
                if any(cur.name.startswith(n) for n in names.split(",")):
                    transforms[o] = mat @ transforms[o]
                    break
                cur = cur.parent

    c = kind == "charge"
    p = kind == "palm"
    if kind in ("fall1", "fall2"):
        falling(move, idx, kind)
    elif kind in ("down", "stagger", "victory"):
        ending(move, idx, kind)
    elif idx == 0:
        move(
            "爐心法杖",
            (1, -0.35, 1.12),
            (-12, 0, 0) if c else (22, 71, -16),
            (-0.13, 0, 0) if c else (0, 0, 0),
        )
        move(
            "左爪,左袖,爐心法杖",
            (0.51, 0, 1.04),
            (-10, -12, -14) if c else (10, 13, -15),
            (0, -0.08, 0.24 if c else -0.05),
        )
        move("右爪,右袖", (-0.51, 0, 1.04), (-72, 15, 6) if c else (26, -12, 0))
        move("頭｜,法帽｜", (0, 0, 1.45), (3, -6, 0) if c else (-3, 4, 6))
        move("波洛｜", (0, 0, 0.27), (4, -3, -7) if c else (-2, 5, 8))
    elif idx == 1:
        move(
            "象鼻｜,鼻端水砲｜", (0, -0.66, 1.89), (-50, -6, -11) if c else (16, -8, 8)
        )
        for sign, side in [(-1, "右"), (1, "左")]:
            move(
                ",".join("坦波｜" + side + x for x in ["大耳", "扇形", "內耳", "耳翼"]),
                (0.53 * sign, 0, 2),
                (0, (-21 if c else 12) * sign, (36 if c else -22) * sign),
            )
            move(
                ",".join("坦波｜" + side + x for x in ["手臂", "肩護", "握拳", "掌背"]),
                (0.55 * sign, 0, 1.37),
                (-43 if c else 22, 0, 0),
            )
        move("頭｜,鼻端水砲｜", (0, 0, 1.45), (6, -4, -11) if c else (-3, 3, 8))
    elif idx == 2:
        move(
            "垂放的左臂",
            (-0.58, -0.07, 1.32),
            (-68, 0, 16) if p else ((-54, -5, 24) if c else (23, 10, -18)),
            (0.17, -0.25, -0.11) if p else (0, 0, 0),
        )
        move(
            "竹葉刃｜,持竹的右臂,右握竹掌",
            (0.54, -0.03, 1.37),
            (12, -3, 4) if c or p else (-8, 12, 6),
        )
        move(
            "頭｜",
            (0, 0, 1.42),
            (2, 0, -20) if p else ((5, -4, 9) if c else (-3, 5, -12)),
        )
        move(
            "糰糰｜",
            (0, 0, 0.24),
            (-4, 7, 29) if p else ((-6, -3, -20) if c else (-4, 6, 13)),
        )
    elif idx == 3:
        move("巨槌｜", (0.63, -0.32, 1.14), (-40, 5, 6) if c else (-13, 96, 21))
        move(
            "右持槌翼,右主飛羽,握槌護帶,握槌的翼尖,巨槌｜",
            (0.12, 0, 1.36),
            (-9, -24, 0) if c else (-15, 8, -6),
        )
        move("左翼,左主飛羽", (-0.6, 0, 1.41), (13, -53, 10) if c else (0, 54, -25))
        move("啾槌｜", (-0.26, 0, 0.24), (5, -5, 8) if c else (-6, 7, -8))
    elif idx == 4:
        move("右胸鰭｜", (-0.38, 0, 1.45), (-63, 36, 23) if c else (0, 36, -25))
        move(
            "左胸鰭｜,潮汐里拉琴｜",
            (0.4, 0, 1.35),
            (-13, -7, -22) if c else (10, 11, 5),
        )
        move("頭｜,背鰭｜", (0, 0, 1.46), (-14, -9, -17) if c else (6, 6, 5))
        move("尾葉｜", (0, 0, 0.5), (25, 0, 15) if c else (-12, 0, -12))
        move("歐洛｜", (0, 0, 0.56), (0, -2, 5) if c else (-2, 6, 6))
    elif idx == 5:
        for sign, side in [(-1, "右"), (1, "左")]:
            for dist, part in [(0.73, "外"), (0.4, "內"), (0.46, "後")]:
                move(
                    "觸手｜" + part + side,
                    (dist * sign, 0, 1.38),
                    (10, (23 if c else -41) * sign, 0),
                )
        move("水晶聖盾｜", (0, -0.58, 1.34), (-15, 0, 0) if c else (18, 0, 0))
        move(
            "璃璃｜",
            (0, 0, 1.37),
            (5, -10, -14) if c else (-8, 9, 9),
            (0, 0, 0),
            (1.09, 1.09, 0.86) if c else (0.97, 0.97, 1.04),
        )
    for o, matrix in original.items():
        o.matrix_world = transforms[o] @ matrix
    bpy.context.view_layer.update()
    return original


cameras = [
    (34, 3.96, 1.45, 0),
    (34, 3.96, 1.46, 0),
    (34, 3.96, 1.45, 0),
    (34, 3.96, 1.46, 0),
    (34, 4, 1.42, 0),
    (34, 3.96, 1.45, 0),
]


def kinds(name):
    return ("charge", "follow", "stagger", "fall1", "fall2", "down", "victory") + (
        ("palm",) if name == "panda" else ()
    )


def pack(directory, name):
    entries = {}
    for palette in "ab":
        for kind in kinds(name):
            key = f"{name}-{palette}-{kind}"
            with Image.open(directory / (key + ".png")) as image:
                if image.size != (352, 352) or image.mode != "RGBA":
                    raise ValueError(f"{key} 應為 352x352 RGBA")
                bounds = image.getchannel("A").getbbox()
                if (
                    not bounds
                    or min(bounds[0], bounds[1], 352 - bounds[2], 352 - bounds[3]) < 4
                ):
                    raise ValueError(f"{key} 空白或貼近畫面邊界")
                buf = io.BytesIO()
                image.save(buf, "WEBP", quality=91, method=6)
                entries[key] = base64.b64encode(buf.getvalue()).decode("ascii")
    path = directory / f"motion-{name}.json"
    path.write_text(
        json.dumps(entries, sort_keys=True, separators=(",", ":")) + "\n",
        encoding="ascii",
    )
    print(path, len(entries), path.stat().st_size)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    directory = parser.parse_args().directory.resolve()
    directory.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.open_mainfile(
        filepath=str(SOURCE.resolve()), use_scripts=False, load_ui=False
    )
    for palette in "ab":
        scene = next(
            s for s in bpy.data.scenes if s.name.endswith("Color " + palette.upper())
        )
        init(scene)
        for i, name in enumerate(FIGHTERS):
            group = next(
                g for g in scene.collection.children if g.name.startswith(GROUPS[i])
            )
            if group != scene.collection.children[i]:
                raise ValueError("角色棚群組順序已改變，請核對鏡頭和關節")
            for obj in list(group.all_objects):
                if not obj.parent:
                    obj.location.x = 0
            bpy.context.view_layer.update()
            for kind in kinds(name):
                original = pose(group, i, kind)
                render(directory, scene, i, f"{name}-{palette}-{kind}", *cameras[i])
                for obj, matrix in original.items():
                    obj.matrix_world = matrix
                bpy.context.view_layer.update()
    for name in FIGHTERS:
        pack(directory, name)


if __name__ == "__main__":
    main()
