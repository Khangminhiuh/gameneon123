"""Draw original 80x80 indexed-grid frames. Run with Python and Pillow."""
from pathlib import Path
import rider_art
from math import hypot
from PIL import Image, ImageDraw



OUT = Path(__file__).resolve().parents[1] / 'public'
INK='#161723'
# Pose anchors: body offset, rear/front knee + ankle, rear/front elbow + fist.
POSES=[
 (0,0, (-8,12),(-19,27),(12,11),(15,27),(-10,11),(-3,7),(13,6),(16,0)),
 (0,1, (-8,11),(-19,26),(12,10),(15,26),(-10,11),(-3,8),(13,6),(16,1)),
 (0,0, (-10,10),(-18,27),(9,10),(10,27),(-9,11),(-2,8),(13,6),(16,0)),
 (0,-1, (-6,12),(-8,28),(9,10),(3,24),(-8,10),(-2,6),(11,7),(14,1)),
 (0,0, (1,12),(8,27),(2,11),(-5,27),(-8,10),(-1,5),(11,9),(14,2)),
 (0,0, (8,12),(16,27),(-7,11),(-15,27),(-9,11),(-3,7),(12,8),(15,1)),
 (0,-1, (6,11),(8,28),(-4,10),(-7,24),(-9,12),(-2,8),(12,7),(15,0)),
 (0,0, (0,11),(-4,27),(6,11),(7,27),(-9,11),(-3,7),(12,7),(15,0)),
 (0,0, (-11,7),(-14,18),(13,3),(10,16),(-12,3),(-8,-4),(12,1),(15,-7)),
 (-1,4, (-10,9),(-18,23),(12,7),(16,23),(-5,6),(1,-4),(11,3),(10,-6)),
 (-2,0, (-8,12),(-17,27),(11,11),(16,27),(-11,9),(-8,4),(11,4),(13,-2)),
 (3,0, (-9,13),(-21,27),(12,10),(14,27),(-9,9),(-4,6),(17,3),(27,2)),
 (0,0, (-9,12),(-18,27),(13,10),(16,27),(-11,9),(-4,5),(14,4),(20,2)),
 (-1,0, (-6,13),(-10,27),(12,0),(8,11),(-11,9),(-5,3),(12,3),(15,-3)),
 (-3,0, (-5,13),(-10,27),(14,-2),(29,-7),(-12,10),(-7,6),(12,4),(15,-1)),
 (2,2, (-10,11),(-19,25),(15,8),(19,25),(-8,9),(-1,4),(17,5),(27,3)),
 (-3,1, (-9,11),(-17,26),(12,9),(16,26),(-12,6),(-9,0),(13,3),(16,-2))
]
# Each polygon is a flat cluster of pixels; coordinates are relative to the hip.
# Offsets and joint coordinates for anticipation, wind-up, contact and recovery.
SPECIAL_POSES = {
    'muteki': [
        (-2,3,(-8,10),(-15,24),(10,3),(6,12),(-9,6),(-3,0),(10,4),(7,-3)),
        (-1,-2,(-9,9),(-13,23),(13,-2),(9,8),(-10,6),(-5,2),(12,1),(11,-5)),
        (3,-2,(-8,9),(-15,24),(14,-4),(31,-8),(-12,9),(-17,7),(12,1),(7,-4)),
        (0,2,(-10,11),(-18,25),(11,8),(15,25),(-9,7),(-5,2),(12,5),(13,0))],
    'gaim': [
        (-2,1,(-10,11),(-18,26),(10,9),(15,26),(-9,8),(-2,3),(11,0),(8,-7)),
        (-2,2,(-10,10),(-17,25),(11,9),(15,25),(-10,7),(-3,4),(8,-5),(6,-14)),
        (2,3,(-12,11),(-21,24),(13,7),(18,24),(-11,6),(-9,4),(12,5),(18,7)),
        (0,1,(-10,11),(-18,26),(12,9),(16,26),(-9,7),(-3,3),(10,8),(15,9))],
    'miku': [
        (-3,3,(-10,11),(-17,24),(8,8),(13,24),(-10,7),(-15,10),(8,4),(4,0)),
        (1,4,(-12,8),(-21,23),(10,9),(13,23),(-14,3),(-19,1),(7,5),(10,2)),
        (5,1,(-14,10),(-24,26),(13,9),(19,26),(-16,4),(-21,8),(19,0),(26,-6)),
        (2,1,(-9,12),(-19,26),(12,10),(17,26),(-11,6),(-16,7),(13,1),(16,-3))],
    'rex': [
        (-3,2,(-10,10),(-16,25),(10,9),(16,25),(-13,2),(-9,-7),(9,7),(5,1)),
        (-4,4,(-12,9),(-18,23),(12,7),(17,23),(-12,-7),(-6,-17),(9,6),(5,-1)),
        (4,6,(-10,9),(-20,21),(13,7),(18,21),(-7,8),(1,12),(16,15),(22,21)),
        (2,3,(-9,11),(-19,24),(11,9),(17,24),(-8,9),(-1,7),(13,11),(15,16))],
    'naruto': [
        (-1,3,(-10,11),(-17,24),(10,9),(16,24),(-9,8),(1,4),(12,6),(5,3)),
        (-2,3,(-10,10),(-17,24),(10,8),(16,24),(-11,9),(-7,6),(12,11),(7,7)),
        (4,2,(-12,12),(-21,25),(13,8),(18,25),(-11,6),(-16,10),(15,6),(27,4)),
        (2,1,(-10,11),(-19,26),(12,9),(17,26),(-9,7),(-6,7),(13,6),(19,5))],
    'faker': [
        (0,0,(-7,13),(-14,27),(9,12),(13,27),(-9,8),(1,1),(9,-4),(5,-10)),
        (-1,0,(-8,12),(-15,27),(9,12),(14,27),(-8,4),(0,0),(10,-8),(12,-14)),
        (1,0,(-8,12),(-15,27),(11,11),(15,27),(-9,8),(-3,5),(17,0),(25,-2)),
        (0,0,(-8,13),(-14,27),(10,12),(14,27),(-8,8),(-2,4),(13,3),(16,0))]
}

def draw_frame(who, pose, showcase=False):
    im = Image.new('RGBA', (80, 80))
    d = ImageDraw.Draw(im)
    ox, oy, *joints = (POSES[pose] if pose < len(POSES) else SPECIAL_POSES[who][pose-len(POSES)])
    origin = (36 + ox, 53 + oy)
    miku = who == 'miku'
    dark, grey, silver, white = '#272638','#646079','#b2a9bc','#e2dcec'
    sea, aqua, ice, violet = '#08748b','#12c7cd','#88f6e8','#765685'
    red, wine, coral = '#db414e','#72233e','#ff946b'
    skin, peach, shade = '#ffdfaf','#efaa85','#b66c68'

    naruto = who == 'naruto'
    faker = who == 'faker'
    orange, rust, gold = '#f57c2a', '#9b462b', '#ffd247'
    fabric, inkblue = '#363440', '#202331'

    def poly(color, *pts, border=None):
        d.polygon([(origin[0]+x,origin[1]+y) for x,y in pts], fill=color, outline=border)

    def line(color, *pts, width=1):
        d.line([(origin[0]+x,origin[1]+y) for x,y in pts], fill=color,width=width)

    def segment(a,b,r1,r2,color,highlight):
        x,y=a; dx,dy=b[0]-x,b[1]-y
        length=hypot(dx,dy) or 1
        def at(t,r):
            return round(x+t*dx-r*dy/length),round(y+t*dy+r*dx/length)
        poly(color,at(0,r1*.6),at(.18,r1),at(1,r2),at(1,-r2),at(.18,-r1),at(0,-r1*.6),border=INK)
        poly(highlight,at(.12,-r1*.38),at(.22,-r1*.72),at(.80,-r2*.6),at(.68,-r2*.08))

    rider=who in ('muteki','gaim')
    muteki=who=='muteki'
    if rider:
        wine,red,coral=(rider_art.BRONZE,rider_art.GOLD,rider_art.IVORY) if muteki else (rider_art.NAVY,rider_art.BLUE,'#7288a0')

    def leg(i):
        knee,foot=joints[i:i+2]
        knee=(round(knee[0]*.8),round(knee[1]*.70))
        foot=(round(foot[0]*(1.02 if pose==14 and i else .76)),round(foot[1]*.70))
        segment((3 if i else -4,0),knee,5.2,3.6,sea if miku else wine,aqua if miku else red)
        segment(knee,foot,3.5,5.5,silver if miku else dark,white if miku else grey)
        if rider:
            rider_art.greave(muteki,knee,foot,segment,poly,line)
            return
        if naruto or faker:
            segment((3 if i else -4,0),knee,5.2,3.6,orange if naruto else inkblue,rust if naruto else fabric)
            segment(knee,foot,4,3,rust if naruto else inkblue,orange if naruto else fabric)
            if naruto and i==0:
                kx,ky=knee
                line(white,(kx-2,ky-5),(kx+3,ky-4),width=2)
        x,y=foot
        poly(grey,(x-5,y-2),(x+2,y-2),(x+6,y+1),(x+6,y+3),(x-5,y+3),border=INK)
        kx,ky=knee
        line(dark,(kx-3,ky),(kx+2,ky-1),width=2)
        if miku:
            poly(red if i else violet,(x-2,y-1),(kx+1,ky+3),(x+3,y))
            line(white,(x+1,y+1),(x+4,y+1))
        else:
            line(silver,(x-3,y-3),(x+1,y-4),width=2)

    def arm(i):
        elbow,hand=joints[i:i+2]
        shoulder=(-6 if i==4 else 6,-14)
        e=(round(elbow[0]*.94),round(elbow[1]*.94)-12)
        h=(round(hand[0]*1.07),round(hand[1]*.92)-12)
        segment(shoulder,e,5,4,silver if miku else red,white if miku else coral)
        segment(e,h,4,3,dark,grey if miku else wine)
        if naruto or faker:
            if naruto and pose in (0,1):
                e=(-11 if i==4 else 13,-8)
                h=(2 if i==4 else 5,-13)
            if faker and showcase and i==6:
                e=(13,-5)
                h=(16,-13)
            segment(shoulder,e,4.5,3.6,inkblue,fabric)
            segment(e,h,3.6,2.4,peach if faker else inkblue,skin if faker else fabric)
            x,y=h
            poly(peach,(x-2,y-2),(x+2,y-2),(x+3,y),(x+2,y+3),(x-2,y+2),border='#885f58')
            if naruto and pose in (0,1):
                line(skin,(x,y),(x,y-5),width=2)
            if faker and showcase and i==6:
                line(skin,(x+2,y-1),(x+4,y-7),width=2)
            return
        if rider:
            rider_art.armour_arm(muteki,shoulder,e,h,segment,poly,line)
        if who=='gaim' and i==6:
            rider_art.saber(pose,h,poly,line)
        x,y=h
        poly(dark if miku else wine,(x-4,y-2),(x-1,y-4),(x+3,y-3),(x+5,y-1),(x+5,y+3),(x+1,y+4),(x-3,y+3),border=INK)
        poly(silver if miku else red,(x-2,y-2),(x+2,y-2),(x+3,y),(x,y+1),(x-2,y))

    # Rear hair, then the near tail. The magenta lining breaks into pointed fins.
    if miku:
        swing=(0,0,-1,-2,-1,0,1,1,-3,1,1,-2,-1,0,-1,-3,2,0,-2,-4,-2)[pose]
        for side in (1,-1):
            def tail(color,pts,edge=None):
                poly(color,*[(side*x+round(swing*max(0,y+31)/36),y) for x,y in pts],border=edge)
            tail(sea,[(6,-32),(13,-33),(16,-28),(17,-19),(22,-11),(27,-8),(29,-4),(26,0),(22,7),(20,9),(21,1),(17,4),(17,-1),(13,0),(16,-6),(11,-13),(8,-23)],INK)
            tail(aqua,[(8,-31),(13,-31),(15,-26),(17,-18),(23,-10),(26,-8),(23,-7),(16,-12),(12,-18)])
            tail(ice,[(12,-30),(14,-26),(15,-21),(14,-22)])
            tail(violet,[(16,-11),(23,-7),(27,-6),(26,-3),(22,2),(24,-3),(20,-1),(20,-5),(16,-3),(18,-7)])
    if naruto:
        drift=(pose%3)-1
        line(inkblue,(-8,-32),(-17,-30),(-23,-33+drift),(-29,-31+drift),width=2)
        line(inkblue,(-8,-31),(-16,-27),(-22,-28+drift),(-25,-26+drift),width=2)
    if muteki:
        rider_art.mane(pose,poly)
    leg(0);arm(4);leg(2)
    if miku:
        poly(grey,(-8,-17),(2,-19),(8,-15),(9,-9),(7,-4),(9,4),(1,5),(-3,3),(-9,4),(-8,-4),(-10,-10),border=INK)
        poly(silver,(-6,-15),(1,-17),(4,-15),(2,-5),(3,3),(-6,2),(-5,-6))
        poly(white,(-4,-15),(0,-16),(1,-8),(-1,-8),(-2,-13))
        line(white,(4,-14),(4,-3));line(dark,(-8,-4),(7,-4),width=3)
        line(silver,(0,-5),(3,-5),(3,-3),(0,-3),(0,-5))
        line(red,(-5,-2),(-8,3),(-12,7),width=2)
        line(dark,(-5,-12),(-5,-9),width=2)
        line(red,(5,-12),(5,-11))
        line(dark,(6,-2),(8,8),(7,13),width=2)
    elif naruto or faker:
        poly(inkblue,(-9,-16),(-4,-18),(5,-18),(9,-15),(8,-2),(9,3),(-8,3),(-7,-6),border=INK)
        if naruto:
            poly(orange,(-7,-9),(-2,-6),(1,-7),(6,-10),(7,1),(-7,1))
            line(rust,(-6,-2),(-3,0));line(silver,(1,-16),(1,1))
        else:
            line(fabric,(-5,-16),(-2,-14),(2,-14),(5,-16))
            line('#e25146',(-5,-10),(-3,-10),(-4,-8));line(silver,(-1,-10),(2,-10))
            line(grey,(6,-15),(8,-14))
    else:
        poly(wine,(-9,-16),(-3,-18),(4,-18),(9,-15),(11,-9),(7,-4),(8,2),(-6,4),(-10,0),(-7,-8),border=INK)
        poly(red,(-8,-14),(-3,-16),(2,-14),(0,-8),(-4,-2),(-8,-2))
        poly(dark,(1,-15),(6,-15),(7,-11),(3,-5),(-3,-2),(-3,-5))
        line(coral,(-7,-13),(-4,-15),(-1,-14),width=2)
        line(grey,(-6,0),(6,-2),width=2)
    if rider:
        rider_art.cuirass(muteki,poly,line)
    if rider:
        if muteki:
            rider_art.muteki_mask(poly,line)
        else:
            rider_art.gaim_mask(poly,line)
        arm(6)
        return im
    arm(6)
    # Narrow three-quarter jaw. The warm contour softens the transition into hair.
    jaw = [(-8,-32),(-5,-35),(5,-35),(9,-31),(9,-27),(9,-25),
           (9,-24),(8,-23),(8,-21),(5,-18),(4,-17),(2,-18),
           (-2,-20),(-5,-23),(-8,-24)]
    if not miku:
        jaw[9:14] = [(9,-21),(7,-19),(4,-17),(2,-17),(-3,-20)]
    poly(peach,*jaw,border='#734e55')
    poly(skin,(-2,-30),(7,-31),(8,-28),(8,-26),(8,-25),(8,-24),
         (7,-21),(4,-18),(1,-20),(-1,-22))
    line(shade,(-6,-26),(-5,-24))
    sclera='#fff4df'
    if miku:
        # Curved lash, light sclera and a two-tone iris all fit in six columns.
        poly(sclera,(-3,-27),(0,-28),(3,-27),(3,-25),(1,-24),(-2,-25))
        line(sea,(1,-27),(1,-25),width=2)
        line(aqua,(1,-25),(2,-25))
        line('#38354a',(-3,-27),(-1,-28),(2,-28),(3,-27))
        line(sclera,(1,-27),(1,-27))
        line('#514254',(6,-28),(8,-29))
        line(sea,(8,-28),(8,-27))
        line('#b26e71',(5,-21),(6,-21))
    else:
        poly(sclera,(-3,-27),(3,-26),(2,-24),(-1,-25))
        line(wine,(1,-26),(2,-25))
        line('#402c36',(-4,-30),(-1,-29),(3,-27))
        line(coral,(2,-25),(2,-25))
        line('#48343b',(6,-28),(8,-29))
        line(wine,(8,-28),(8,-27))
        line('#995f61',(4,-21),(6,-22))
    line('#d2977c',(7,-24),(7,-24))
    if miku:
        poly(aqua,(-12,-24),(-14,-28),(-12,-34),(-9,-39),(-4,-41),(4,-41),(8,-39),(12,-36),(14,-30),(14,-26),(11,-29),(8,-31),(8,-27),(5,-30),(4,-33),(1,-29),(-2,-27),(-1,-31),(-5,-28),(-7,-23),(-8,-20),(-10,-23),border=INK)
        poly(ice,(-10,-34),(-7,-38),(-2,-40),(3,-40),(0,-38),(-3,-37),(-6,-33),(-8,-32))
        poly('#4fe2d7',(-5,-38),(-1,-39),(1,-38),(-1,-36),(-4,-33),(-3,-36),(-6,-35))
        poly(ice,(3,-38),(6,-38),(9,-35),(10,-32),(7,-34))
        poly(sea,(-7,-32),(-4,-34),(-7,-27),(-9,-23),(-9,-26))
        poly(grey,(-14,-34),(-11,-36),(-9,-34),(-10,-27),(-12,-25),(-15,-27),border=INK)
        line(red,(-13,-32),(-13,-28))
        poly(sea,(-7,-30),(-4,-31),(-5,-26),(-4,-22),(-7,-24))
        poly(white,(-8,-18),(-5,-19),(0,-16),(5,-17),(6,-13),(2,-10),(-4,-12),border=grey)
        line(dark,(-2,-16),(0,-12))
    elif naruto:
        poly(gold,(-11,-26),(-14,-31),(-11,-32),(-16,-35),(-10,-35),(-12,-40),(-6,-38),(-7,-43),(-2,-40),(1,-46),(4,-40),(9,-44),(9,-39),(15,-40),(12,-35),(16,-34),(11,-31),(11,-27),(7,-30),(-7,-29),border=INK)
        poly('#fff39b',(-10,-37),(-6,-36),(-6,-40),(-3,-37),(1,-42),(0,-37),(-4,-34))
        poly(inkblue,(-12,-33),(9,-34),(11,-30),(-10,-28),border=INK)
        poly(silver,(-6,-32),(6,-33),(7,-31),(-6,-30))
        line(grey,(-1,-31),(1,-32),(3,-31))
        line(shade,(-5,-24),(-2,-23));line(shade,(-5,-22),(-3,-21))
        line(sea,(1,-26),(1,-25))
    elif faker:
        poly('#322a2e',(-10,-23),(-13,-28),(-13,-35),(-10,-38),(-5,-41),(1,-42),(8,-40),(12,-36),(13,-30),(9,-30),(7,-27),(6,-31),(3,-28),(-2,-28),(1,-32),(-6,-29),(-8,-25),border=INK)
        poly('#574643',(-11,-34),(-8,-37),(-3,-39),(1,-39),(-4,-37),(-7,-33))
        line('#443638',(3,-39),(8,-37),(10,-34))
        # Two wire rims and a bridge at three-quarter perspective.
        x,y=origin
        for bounds in [(-6,-28,3,-22),(5,-29,11,-23)]:
            a,b,c,e=bounds
            d.ellipse((x+a,y+b,x+c,y+e),outline='#4a404a')
        line(dark,(3,-26),(5,-27));line(grey,(-9,-28),(-6,-26))
        line('#7f5554',(3,-20),(6,-20),(7,-21))
    else:
        poly(wine,(-11,-21),(-14,-27),(-13,-31),(-16,-33),(-12,-34),(-15,-40),(-8,-38),(-8,-43),(-3,-40),(0,-46),(4,-40),(9,-44),(9,-39),(14,-40),(12,-35),(16,-34),(11,-30),(6,-30),(8,-33),(3,-30),(-2,-30),(-5,-26),(-7,-27),(-8,-21),border=INK)
        poly(red,(-12,-39),(-8,-37),(-7,-40),(-2,-37),(0,-42),(3,-39),(1,-35),(-4,-33),(-8,-33))
        poly(coral,(-7,-38),(-5,-37),(-3,-36),(-6,-36))
        poly(red,(4,-37),(8,-40),(7,-36),(12,-38),(10,-34),(5,-32),(7,-35),(2,-33))
        line(dark,(-9,-29),(-3,-30),(6,-31),width=2)
    return im

for who in ('miku','rex','naruto','faker','muteki','gaim'):
    cell=80
    atlas=Image.new('RGBA',(cell*(len(POSES)+len(SPECIAL_POSES[who])),cell))
    for i in range(len(POSES)+len(SPECIAL_POSES[who])):
        atlas.paste(draw_frame(who,i),(i*cell,0))
    atlas.save(OUT/(who+'-frames.png'),optimize=True)
    idle=draw_frame(who,0,showcase=True)
    idle.crop(idle.getbbox()).save(OUT/(who+'.png'),optimize=True)
    idle.crop((19,6,54,41)).save(OUT/(who+'-face.png'),optimize=True)
