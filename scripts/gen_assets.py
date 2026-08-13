#!/usr/bin/env python3
"""Batch-generate all game assets via nano-banana, chroma-key sprites, resize, and
install into public/assets/. Idempotent: skips outputs that already exist.

Run:  $CCSKILL_NANOBANANA_DIR/venv/bin/python scripts/gen_assets.py
"""
import os
import subprocess
import sys
import glob
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NB = os.environ.get("CCSKILL_NANOBANANA_DIR", os.path.expanduser("~/projects/ccskill-nanobanana"))
PY = os.path.join(NB, "venv", "bin", "python")
GEN = os.path.join(NB, "generate_image.py")
RAW = os.path.join(ROOT, "assets_raw")
OUT = os.path.join(ROOT, "public", "assets")
STYLE_REF = os.path.join(RAW, "test", "20260813_141618.jpg")  # approved Javelin style sample

sys.path.insert(0, os.path.join(ROOT, "scripts"))
from process_sprite import key_out  # noqa: E402
from PIL import Image  # noqa: E402

SPRITE_TAIL = (
    " Isometric three-quarter view, camera elevated about 50 degrees, unit facing toward lower-left. "
    "The whole unit centered and fully visible, rendered on a flat solid pure magenta background #FF00FF "
    "with no ground texture and no cast shadow. Realistic military illustration style, muted palette of "
    "khaki, olive drab, steel blue and grey, overcast Eastern European light, gritty but clean. "
    "Match the illustration style, level of detail and camera angle of the reference image exactly. "
    "No text, no watermark, no border."
)

TOWERS = {
    "rifle_squad": "a Ukrainian infantry fire team of three soldiers in pixel MM-14 camouflage manning a PKM machine gun inside a small sandbagged foxhole",
    "nlaw": "a single Ukrainian soldier in pixel camouflage kneeling behind low concrete rubble aiming an NLAW disposable anti-tank launcher",
    "stinger": "a Ukrainian soldier standing in a shallow dugout aiming a FIM-92 Stinger MANPADS launcher up toward the sky",
    "mortar": "a Ukrainian 120mm mortar position: two crew members, mortar tube angled upward, open ammo crates, low sandbag ring",
    "gepard": "a Gepard self-propelled anti-aircraft gun in green-tan camouflage, twin 35mm cannons elevated toward the sky, parked in a shallow revetment",
    "ew_station": "a military pickup truck fitted with an electronic warfare antenna mast and dome jammer array, cables running to a small olive tent",
    "bradley": "a US M2 Bradley infantry fighting vehicle in green camouflage, hull-down behind an earth berm, 25mm turret traversed to the lower-left",
    "m777": "a Ukrainian M777 155mm towed howitzer emplacement with split trails dug in, camouflage netting, two crew members carrying a shell",
    "leopard2": "a Leopard 2A6 main battle tank with long 120mm gun in a hull-down dug-in fighting position, earth berm in front, camouflage net over the rear",
}

ENEMIES = {
    "infantry": "a squad of three Russian mobilized infantry soldiers in plain olive-drab uniforms and green helmets walking with AK rifles, weary posture",
    "assault": "two Russian assault infantry in modern Ratnik combat gear with body armor and balaclavas running forward crouched, rifles raised",
    "btr82": "a Russian BTR-82A eight-wheeled armored personnel carrier in dark green camouflage with a Z marking painted on the hull side, driving",
    "bmp3": "a Russian BMP-3 tracked infantry fighting vehicle in green camouflage with a Z marking, moving with slight dust behind the tracks",
    "t72": "a Russian T-72B3 main battle tank with explosive reactive armor blocks and an improvised anti-drone cope cage welded above the turret, Z marking",
    "t90": "a Russian T-90M main battle tank in dark green-brown camouflage, angular welded turret with reactive armor, Z marking, imposing",
    "shahed": "a Shahed-136 delta-wing loitering munition drone in dark grey with visible propeller at the rear, in level flight seen from above at a three-quarter angle",
    "ka52": "a Russian Ka-52 Alligator attack helicopter with coaxial twin rotors and stub wings with rocket pods, in flight seen from above at a three-quarter angle",
}

ART_TAIL = (
    " Cinematic realistic military illustration, muted palette of khaki, olive drab, steel blue and grey, "
    "overcast Eastern European light, gritty painterly detail like a war-documentary key art. "
    "Wide 4:3 composition. No text, no watermark, no border, no gore."
)

CARD_ART = {
    "rifle_squad": "a Ukrainian machine gun team firing a PKM from a muddy trench line, tracer rounds streaking into morning fog",
    "nlaw": "a Ukrainian soldier firing an NLAW from behind a garden wall, backblast dust, a wheeled APC burning far down the road",
    "javelin": "a Javelin missile in its final top-attack dive onto a tank below, smoke arc across a grey sky, launch team small in the foreground",
    "stinger": "a Ukrainian soldier launching a Stinger missile from a field's edge, the missile's smoke trail rising toward a distant helicopter silhouette",
    "mortar": "a Ukrainian mortar crew at dusk, one soldier dropping a round into the 120mm tube, muzzle flash lighting their faces",
    "gepard": "a Gepard anti-aircraft gun firing both 35mm cannons upward at night, arcs of tracer converging on a small dark drone",
    "ew_station": "an electronic-warfare truck on a hilltop at dusk, antenna mast extended, operator lit by a laptop screen, faint jamming waves suggested in the sky",
    "bradley": "an M2 Bradley advancing through a shattered village street firing its autocannon, muzzle flash reflected in broken windows",
    "m777": "an M777 howitzer firing at dawn, an enormous horizontal muzzle blast and dust ring, crew braced with mouths open",
    "leopard2": "a hull-down Leopard 2A6 firing its 120mm gun from behind an earth berm, shockwave dust ring, spent sabot petals in the air",
    "fpv_strike": "a first-person-view racing drone with a strapped RPG warhead diving steeply toward the open top hatch of a tank below",
    "switchblade": "a Switchblade loitering munition popping out of its launch tube with wings unfolding, soldier crouched beside the tube",
    "himars": "a HIMARS launcher truck at dusk firing a rocket salvo, six smoke trails fanning into a purple sky",
    "tb2_strike": "a Bayraktar TB2 drone seen from slightly above releasing a small guided munition, patchwork fields far below",
    "minefield": "gloved hands of a combat engineer planting a green circular TM-62 anti-tank mine into cut grass, a row of already-buried mines behind",
    "starlink": "a white flat Starlink dish antenna on a trench parapet at night wired to a rugged laptop, satellite streaks across a starry sky",
    "ammo_drop": "soldiers rushing to unload green ammunition crates from a battered civilian pickup truck, crates stacked in mud",
    "dragon_teeth": "long converging rows of grey concrete pyramid dragon's teeth stretching across a muddy autumn field under low clouds",
    "trench": "a zigzag trench line with timber-reinforced walls seen from a low drone, soldiers reinforcing a firing step with sandbags",
    "bridge_demo": "a concrete road bridge over a grey river collapsing mid-span in a controlled demolition, water spray and smoke, seen from the far bank",
}

MAPS = {
    "l1": "late-autumn Ukrainian steppe farmland: harvested wheat fields, windbreak tree lines, a couple of small farmhouses with sheet-metal roofs near the road, shell craters here and there",
    "l2": "a small rural Ukrainian village: scattered cottages with damaged roofs and gardens, picket fences, a central dirt crossroads, some burned roof timbers",
    "l3": "a river crossing: a wide grey-blue river running horizontally across the middle of the map, two parallel concrete road bridges, reed beds along the banks, muddy approaches",
    "l4": "industrial outskirts of a Ukrainian city: corrugated warehouses, a rail siding with freight cars, cracked concrete lots, rusty pipes, distant smokestacks",
}

MAP_TAIL = (
    " Top-down aerial view, camera almost directly overhead. Follow the attached layout reference image "
    "EXACTLY: brown cells are unpaved dirt roads (keep them clearly readable as continuous roads aligned "
    "to the reference grid), light green cells are open flat buildable ground, dark green cells are "
    "impassable obstacles (dense trees, rubble piles or wrecks), blue cells are river water, grey cells "
    "marked between water are concrete road bridges, the cell marked H is a fortified sandbag command "
    "bunker, cells marked S are where the road meets the map edge. Do not draw any grid lines, letters, "
    "units or vehicles. Realistic muted military palette, overcast light, painterly aerial map for a "
    "strategy game. No text, no watermark."
)

TITLE_PROMPT = (
    "Vertical 9:16 key art for a military tower defense game: a lone Ukrainian soldier seen from behind "
    "standing on a trench parapet at dawn, a Javelin launcher on the shoulder, looking over a wide valley "
    "where a defeated armored column smokes along a dirt road, moody grey-gold sky with drones as tiny "
    "silhouettes. Keep the upper third of the image relatively calm sky for a game logo. Realistic military "
    "illustration, muted khaki, olive and steel blue palette. No text, no watermark, no gore."
)


def newest(d):
    files = [f for f in glob.glob(os.path.join(d, "*")) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
    return max(files, key=os.path.getmtime) if files else None


def generate(prompt, aspect, resolution, workdir, references=()):
    os.makedirs(workdir, exist_ok=True)
    before = set(glob.glob(os.path.join(workdir, "*")))
    cmd = [PY, GEN, prompt, "--resolution", resolution, "--aspect", aspect, "--output", workdir]
    for r in references:
        cmd += ["--reference", r]
    for attempt in range(3):
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
        after = set(glob.glob(os.path.join(workdir, "*")))
        new = [f for f in after - before if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
        if new:
            return max(new, key=os.path.getmtime)
        print(f"    attempt {attempt+1} failed: {res.stdout[-300:]} {res.stderr[-300:]}", flush=True)
    return None


def install_sprite(src, dst, max_size=512, tol=90):
    img = key_out(Image.open(src), tol)
    bbox = img.getbbox()
    if bbox:
        pad = 4
        bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad),
                min(img.width, bbox[2] + pad), min(img.height, bbox[3] + pad))
        img = img.crop(bbox)
    if max(img.size) > max_size:
        img.thumbnail((max_size, max_size), Image.LANCZOS)
    img.save(dst)


def install_jpg(src, dst, size):
    img = Image.open(src).convert("RGB")
    img = img.resize(size, Image.LANCZOS)
    img.save(dst, quality=88)


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = []

    for uid, desc in TOWERS.items():
        jobs.append(("sprite", f"u_{uid}.png",
                     "Single isolated video game unit sprite for a realistic military strategy game: " + desc + "." + SPRITE_TAIL,
                     "1:1", "1K", [STYLE_REF]))
    for eid, desc in ENEMIES.items():
        jobs.append(("sprite", f"e_{eid}.png",
                     "Single isolated video game unit sprite for a realistic military strategy game: " + desc + "." + SPRITE_TAIL,
                     "1:1", "1K", [STYLE_REF]))
    for cid, desc in CARD_ART.items():
        jobs.append(("art", f"art_{cid}.jpg",
                     "Card illustration for a military strategy card game: " + desc + "." + ART_TAIL,
                     "4:3", "1K", [STYLE_REF]))
    for mid, terrain in MAPS.items():
        guide = os.path.join(RAW, "guides", f"guide_{mid}.png")
        jobs.append(("map", f"map_{mid}.jpg",
                     "Battlefield map for a tower defense game, " + terrain + "." + MAP_TAIL,
                     "3:4", "2K", [guide]))
    jobs.append(("title", "title.jpg", TITLE_PROMPT, "9:16", "2K", []))

    total = len(jobs)
    done = 0
    failed = []
    for kind, outname, prompt, aspect, resolution, refs in jobs:
        done += 1
        dst = os.path.join(OUT, outname)
        if os.path.exists(dst):
            print(f"[{done}/{total}] skip {outname} (exists)", flush=True)
            continue
        print(f"[{done}/{total}] gen {outname} ...", flush=True)
        workdir = os.path.join(RAW, "work", outname.rsplit(".", 1)[0])
        src = generate(prompt, aspect, resolution, workdir, refs)
        if not src:
            failed.append(outname)
            print(f"    FAILED {outname}", flush=True)
            continue
        if kind == "sprite":
            install_sprite(src, dst)
        elif kind == "art":
            install_jpg(src, dst, (512, 384))
        elif kind == "map":
            install_jpg(src, dst, (720, 960))
        else:
            install_jpg(src, dst, (720, 1280))
        print(f"    ok -> {dst}", flush=True)

    # Javelin tower: reuse the approved style sample
    jav = os.path.join(OUT, "u_javelin.png")
    if not os.path.exists(jav):
        install_sprite(STYLE_REF, jav)
        print("installed u_javelin.png from style sample", flush=True)

    print(f"DONE. {total - len(failed)}/{total} ok. failed: {failed}", flush=True)


if __name__ == "__main__":
    main()
