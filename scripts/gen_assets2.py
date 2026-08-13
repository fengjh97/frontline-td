#!/usr/bin/env python3
"""Batch 2: campaign expansion assets — 16 maps, 9 brother portraits, 4 new card
arts, 3 new unit sprites, 3 story illustrations. Idempotent like gen_assets.py."""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from gen_assets import (  # noqa: E402
    RAW, OUT, STYLE_REF, SPRITE_TAIL, ART_TAIL, MAP_TAIL,
    generate, install_sprite, install_jpg,
)
from PIL import Image  # noqa: E402

MAPS2 = {
    "hostomel": "a military cargo airport under assault at dawn: wide concrete apron and taxiways as open ground, a giant destroyed cargo aircraft hangar at one side, fuel trucks, scattered crates, light snow patches on concrete",
    "chernihiv": "a besieged northern Ukrainian city edge in early March: a river running horizontally with a single concrete road bridge, five-story apartment blocks with shell damage, bare trees, slush and mud",
    "kharkiv": "the eastern edge of a large Ukrainian city: wide avenue entering from the north, panel apartment blocks, a tram line, shelled kiosks and barricades of concrete blocks, early spring grey",
    "izyum": "rolling open farmland with a winding dirt road, muddy rasputitsa season, deep vehicle ruts, flooded shell craters, a burned farmstead, treelines on field boundaries",
    "sievero": "a dense ruined industrial city block: collapsed apartment buildings, rubble-choked narrow streets, a shattered chemical plant skyline, grey dust over everything",
    "himars_night": "steppe roads at dusk turning to night: two roads entering from the corners converging toward the south, distant burning ammunition depot glow on the horizon, deep blue twilight tones with warm fire light",
    "kherson_br": "a huge river with a long concrete highway bridge crossing it vertically, southern Ukrainian steppe on both banks, sandbanks, the bridge deck cratered with holes, summer haze",
    "balakliia": "wide golden September steppe with three parallel dirt roads running south, abandoned enemy positions with dug trenches, scattered burned trucks, harvest stubble fields",
    "lyman": "a pine forest crossroads in autumn: sandy soil, dense pine stands as obstacles, log-covered dugouts, two roads hugging the map edges converging at the bottom, golden October light",
    "kherson_city": "the northern entrance of a liberated southern city: tree-lined boulevard, low houses with gardens, welcome billboards, some mined verges marked with tape, bright November light",
    "kyiv_winter": "a snow-covered capital city district at night: rooftops and courtyards, a thermal power plant with tall chimneys at the bottom as the protected objective, streets lit by emergency lights, falling snow",
    "bakhmut": "a completely ruined small city in winter: every building shattered, three roads from the north through rubble fields, burned vehicles, mud and snow mixed, apocalyptic grey-brown",
    "robotyne": "flat southern steppe cut by dense minefield belts: rows of surface-laid mines and dragon's teeth as dark obstacle cells, two narrow cleared breach lanes as roads, burned hulks in the fields, high summer sun",
    "vovchansk": "a border town in late spring: small houses along two roads from the north, a river stream, aggressive fresh craters from glide bombs, green foliage against grey destruction",
    "kursk": "rolling border countryside: a customs checkpoint at the top, two roads through green summer fields and woods, farm windbreaks, freshly dug positions",
    "pokrovsk": "endless golden wheat fields under a heavy grey sky: three long straight dirt roads from the north converging at a lone fortified farmstead at the bottom, no trees, oppressive emptiness",
}

PORTRAIT_TAIL = (
    " Military portrait, chest-up, three-quarter view, looking slightly past the camera, plain dark "
    "olive background like an ID photo backdrop. Realistic military illustration style matching the "
    "reference image, muted palette of khaki, olive drab and steel blue, overcast light, painterly "
    "but precise. No text, no watermark, no border."
)

PORTRAITS = {
    "misha": "a Ukrainian soldier in his late twenties, tired thoughtful hazel eyes, short brown hair, pixel MM-14 camouflage jacket, a wedding ring on a cord around his neck — the narrator, an ordinary man carrying too much memory",
    "taras": "a very young Ukrainian soldier around twenty, bright eager blue eyes, blond undercut hair, slightly oversized helmet pushed back, university-student energy in a fresh uniform",
    "sashko": "a rugged Ukrainian coal miner turned soldier in his forties, weathered square face with deep lines, grey-streaked stubble beard, calm heavy gaze, worn 2014-era camouflage with a scarf",
    "davyd": "a Georgian volunteer fighter in his thirties, black beard, aquiline nose, intense dark eyes, a Caucasian burka-style shoulder cloak detail over modern body armor, small Georgian flag patch",
    "lukas": "a Lithuanian volunteer sniper in his early thirties, pale grey eyes, gaunt sharp features, light stubble, ghillie hood pushed back, quiet and unreadable expression, small Lithuanian flag patch",
    "pawel": "a Polish volunteer ex-special-forces soldier in his late thirties, broad grin, broken nose, reddish short beard, modern plate carrier full of pouches, small Polish flag patch",
    "polkovnyk": "a Soviet-era artillery colonel in his late sixties, silver crew cut, deep-set stern eyes, magnificent grey mustache, old-fashioned officer bearing, modern uniform worn with old habits and one Soviet-era wristwatch",
    "mykola": "a gentle Ukrainian medic in his mid-twenties, soft brown eyes, round friendly face, glasses, medic pouch with red cross, a puppy-loving warmth entirely out of place in war",
    "jones": "a British Army instructor in his forties, sandy hair, wind-burned face, sharp grey eyes, multicam uniform with instructor armband and Union Jack patch, clipboard under one arm",
}

CARD_ART2 = {
    "patriot": "a Patriot air-defense battery at night, radar vehicle and erected launcher, one interceptor missile streaking vertically into a dark sky toward an incoming glow",
    "storm_shadow": "a sleek grey cruise missile skimming low over fields at dawn, wings extended, a distant fortified target on the horizon",
    "f16": "an F-16 fighter jet with Ukrainian trident markings banking low over wheat fields, releasing flares, afterburner glowing",
    "medevac": "a battered armored medevac vehicle with red cross markings racing down a dirt road at dusk, dust plume behind, medics steadying a stretcher inside the open rear doors",
}

SPRITES2 = {
    "u_patriot": "a Patriot surface-to-air missile battery emplacement: angled quad launcher box on a truck bed, separate flat radar panel unit, sandbag perimeter",
}

ENEMIES2 = {
    "e_wagner": "two mercenary assault infantry in dark grey-black uniforms without national insignia, one with a shovel strapped to his back, running crouched with rifles, brutal heavy build",
    "e_efpv": "a small black quadcopter FPV attack drone carrying a slung RPG warhead underneath, seen from above at a three-quarter angle, propellers blurred",
}

STORY_TAIL = (
    " Cinematic widescreen illustration, realistic military painting style matching the reference, "
    "muted palette, strong atmosphere, emotional but restrained, no gore, no text, no watermark."
)

STORY = {
    "st_farewell": "a crowded Ukrainian train station platform in February 2022: a young man in civilian clothes with a duffel bag embracing his mother, snow falling, other men queuing at a recruitment table, breath visible in cold air",
    "st_night": "two soldiers sharing a cigarette in a snowy trench at night under distant flare light, helmets off, faces lit warm against the blue dark, artillery glow on the horizon",
    "st_wheat": "a single rifle planted bayonet-down in an endless golden wheat field with a helmet resting on the stock, wind bending the wheat, heavy grey sky, tiny white butterflies",
}


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = []
    for mid, terrain in MAPS2.items():
        guide = os.path.join(RAW, "guides", f"guide_{mid}.png")
        jobs.append(("map", f"map_{mid}.jpg",
                     "Battlefield map for a tower defense game, " + terrain + "." + MAP_TAIL,
                     "3:4", "2K", [guide]))
    for pid, desc in PORTRAITS.items():
        jobs.append(("portrait", f"p_{pid}.jpg",
                     "Character portrait for a military strategy game: " + desc + "." + PORTRAIT_TAIL,
                     "1:1", "1K", [STYLE_REF]))
    for cid, desc in CARD_ART2.items():
        jobs.append(("art", f"art_{cid}.jpg",
                     "Card illustration for a military strategy card game: " + desc + "." + ART_TAIL,
                     "4:3", "1K", [STYLE_REF]))
    for sid, desc in SPRITES2.items():
        jobs.append(("sprite", f"{sid}.png",
                     "Single isolated video game unit sprite for a realistic military strategy game: " + desc + "." + SPRITE_TAIL,
                     "1:1", "1K", [STYLE_REF]))
    for eid, desc in ENEMIES2.items():
        jobs.append(("sprite", f"{eid}.png",
                     "Single isolated video game unit sprite for a realistic military strategy game: " + desc + "." + SPRITE_TAIL,
                     "1:1", "1K", [STYLE_REF]))
    for stid, desc in STORY.items():
        jobs.append(("story", f"{stid}.jpg",
                     "Story illustration for a military strategy game: " + desc + "." + STORY_TAIL,
                     "16:9", "2K", [STYLE_REF]))

    total = len(jobs)
    done = 0
    failed = []
    for kind, outname, prompt, aspect, resolution, refs in jobs:
        done += 1
        dst = os.path.join(OUT, outname)
        if os.path.exists(dst):
            print(f"[{done}/{total}] skip {outname}", flush=True)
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
        elif kind == "portrait":
            install_jpg(src, dst, (256, 256))
        elif kind == "art":
            install_jpg(src, dst, (512, 384))
        elif kind == "map":
            install_jpg(src, dst, (720, 960))
        else:
            install_jpg(src, dst, (1024, 576))
        print(f"    ok -> {dst}", flush=True)

    print(f"DONE2. {total - len(failed)}/{total} ok. failed: {failed}", flush=True)


if __name__ == "__main__":
    main()
