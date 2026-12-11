"""Armor details for the same 80px body and pose grid as Rex and Naruto."""
from math import cos, radians, sin

INK = '#161723'
GOLD, BRONZE, IVORY = '#edbc49', '#a56a36', '#fff1ad'
NAVY, BLUE, ORANGE = '#222741', '#374e78', '#f37a2b'

def mane(pose, poly):
    shift = -2 if pose in (8, 11, 14, 19) else 0
    # Long rear locks share a root behind the helmet. Only their tips sway.
    locks = [
        [(-5,-35),(-13,-38),(-21,-39),(-29,-42),(-25,-37),(-18,-34),(-8,-28)],
        [(-6,-33),(-16,-35),(-23,-34),(-32,-28),(-23,-30),(-16,-29),(-8,-25)],
        [(-7,-29),(-17,-30),(-23,-26),(-31,-18),(-23,-22),(-16,-24),(-9,-23)],
        [(-6,-26),(-14,-25),(-20,-18),(-22,-10),(-17,-15),(-12,-19),(-7,-20)]]
    for lock in locks:
        points=[(x,y+(shift if x<-18 else 0)) for x,y in lock]
        poly(BRONZE,*points,border=INK)
        root, ridge, shoulder, tip = points[:4]
        poly(GOLD,(root[0]-1,root[1]),ridge,shoulder,(tip[0]+3,tip[1]),(shoulder[0],shoulder[1]+2))
        poly(IVORY,ridge,shoulder,(shoulder[0]+4,shoulder[1]+1))

def muteki_mask(poly,line):
    poly(BRONZE,(-11,-33),(-8,-37),(-2,-39),(6,-38),(11,-34),(13,-28),
         (11,-23),(8,-19),(4,-16),(-1,-17),(-7,-21),(-11,-26),border=INK)
    poly('#ddd2b3',(-7,-26),(1,-23),(7,-24),(11,-27),(10,-21),(6,-18),
         (2,-17),(-3,-19),border=INK)
    line('#77707a',(-2,-21),(2,-20),(7,-21))
    poly(INK,(-10,-31),(-4,-32),(3,-29),(6,-29),(12,-32),(12,-27),(8,-23),(2,-22),(-5,-24))
    poly(GOLD,(-12,-28),(-14,-37),(-9,-34),(-10,-41),(-5,-37),(-4,-43),
         (-1,-39),(4,-47),(6,-39),(9,-43),(10,-37),(13,-39),(11,-33),
         (6,-29),(3,-28),(-4,-32),(-8,-32),border=INK)
    line(IVORY,(0,-36),(4,-44),(4,-40))
    line('#ad7133',(-8,-38),(-5,-34),(-2,-33))
    poly('#1e776e',(1,-34),(4,-38),(7,-34),(4,-30),border=INK)
    line('#76f2ba',(3,-34),(4,-36),(5,-34))
    line(IVORY,(-10,-31),(-7,-29))
    poly(GOLD,(-11,-29),(-7,-26),(-7,-20),(-10,-22),border=INK)

    # Pixel rows preserve the angled lenses and the narrow bridge at game size.
    lens_colors = {'s':'#e5d8bf','w':'#fff5db','p':'#c860d3','b':'#478cc6','g':'#86e28a','k':INK}
    lenses = [
        ((-7,-30), ('pk........','ppsk......','bpwwsk....','kbwwwwsk..',
                    '.kgbggwwsk','..skgggggk','....ssskkk')),
        ((6,-29), ('.....sk','....swk','..kswpk','.kswwbk','kswggbk','.kgggsk','..kskk.'))
    ]
    for (left,top),rows in lenses:
        for y,row in enumerate(rows):
            for x,pixel in enumerate(row):
                if pixel in lens_colors:
                    point=(left+x,top+y)
                    line(lens_colors[pixel],point,point)


def saber(pose,hand,poly,line):
    angle = radians({8:-69,11:-83,15:-82,17:-137,18:-108,19:76,20:70}.get(pose,-68))
    def at(u,v):
        return round(hand[0]+u*cos(angle)-v*sin(angle)), round(hand[1]+u*sin(angle)+v*cos(angle))
    def plate(color,points,border=None):
        poly(color,*[at(u,v) for u,v in points],border=border)
    plate('#437759',[(-6,-2),(5,-2),(6,2),(-6,2)],INK)
    plate('#ff862d',[(4,-3),(13,-3),(20,-5),(27,-9),(31,-14),(30,-7),
                     (25,0),(18,5),(10,7),(5,6)],INK)
    line('#ad4e28',at(8,5),at(15,4),at(22,1),at(26,-3))
    line('#fff1c7',at(6,-1),at(13,-1),at(20,-3),at(26,-7),at(30,-12),width=2)
    for u,v in [(10,1),(16,0),(21,-2)]:
        line('#ffcf78',at(u,v),at(u+2,v+3))
    plate('#56a251',[(2,-4),(5,-5),(7,-2),(6,5),(3,6),(2,3)],INK)
    line('#c5eb81',at(4,-3),at(5,0))

def gaim_mask(poly,line):
    shell=[(-12,-32),(-11,-38),(-7,-41),(-2,-42),(0,-44),(3,-44),(5,-41),
           (10,-40),(13,-35),(14,-27),(12,-20),(7,-16),(2,-15),(-5,-18),(-10,-22)]
    poly(NAVY,*shell,border=INK)
    line('#406785',(-9,-35),(-7,-38),(-3,-39),(2,-40),(7,-39))
    line('#61aa74',(0,-42),(2,-43),(4,-42))
    poly('#e4ab28',(-13,-45),(-8,-40),(-2,-36),(1,-35),(3,-41),(5,-41),
         (6,-35),(10,-35),(14,-37),(12,-31),(7,-30),(4,-26),(1,-30),
         (-4,-31),(-10,-35),border=INK)
    line('#fff393',(-11,-42),(-8,-38),(-4,-35))
    line('#ffd843',(4,-39),(4,-34))
    poly('#c1c1b1',(-10,-31),(-4,-30),(3,-27),(6,-27),(12,-31),
         (13,-27),(10,-21),(5,-18),(-1,-19),(-7,-23),border=INK)
    poly('#ff821e',(-8,-29),(-3,-28),(2,-26),(1,-23),(-3,-21),(-7,-24),border=INK)
    poly('#ff821e',(5,-26),(12,-29),(11,-24),(8,-21),(5,-22),border=INK)
    line('#984121',(-6,-26),(-3,-25),(-2,-23))
    line('#ffd765',(-6,-28),(-3,-27));line('#ad4624',(8,-25),(10,-24))
    line('#b9c5bf',(0,-19),(4,-17),(8,-19))
    line(GOLD,(-10,-29),(-9,-24))

def greave(muteki,knee,foot,segment,poly,line):
    x,y=foot
    k,j=knee
    segment(knee,foot,4.2,4.1,BRONZE if muteki else NAVY,GOLD if muteki else BLUE)
    poly(GOLD if muteki else BLUE,(k-4,j-2),(k,j-4),(k+4,j-2),(k+3,j+1),(k-1,j+3),(k-4,j+1),border=INK)
    line(IVORY if muteki else GOLD,(k-2,j),(k+1,j-1))
    poly(GOLD if muteki else BLUE,(x-4,y-3),(x+1,y-4),(x+3,y-2),(x+7,y),(x+7,y+3),(x-5,y+3),border=INK)
    line(IVORY if muteki else '#5985ac',(x+1,y-2),(x+4,y))
    line('#986625' if muteki else NAVY,(x-3,y+2),(x+5,y+2))

def armour_arm(muteki,shoulder,elbow,hand,segment,poly,line):
    x,y=shoulder
    segment(elbow,hand,4,3.2,BRONZE if muteki else NAVY,GOLD if muteki else BLUE)
    base=GOLD if muteki else ORANGE
    poly(base,(x-5,y),(x-4,y-4),(x,y-6),(x+4,y-4),(x+5,y),(x+3,y+3),(x-3,y+2),border=INK)
    line(IVORY if muteki else '#ffbc62',(x-3,y-2),(x,y-4),(x+2,y-3))
    line(BRONZE if muteki else '#9f4129',(x-2,y+1),(x+3,y))

def cuirass(muteki,poly,line):
    if muteki:
        poly(BRONZE,(-9,-16),(-5,-19),(0,-18),(4,-19),(9,-15),(8,-9),(4,-6),(-5,-5),(-9,-10),border=INK)
        poly(GOLD,(-8,-14),(-4,-17),(0,-15),(1,-12),(5,-15),(8,-15),(6,-11),(1,-8),(-3,-11))
        line(IVORY,(-6,-14),(-4,-15),(-1,-13))
        poly(GOLD,(-9,-1),(-4,-3),(5,-3),(9,-1),(11,4),(6,3),(3,1),(-1,1),(-7,4),border=INK)
        line('#57c893',(-7,1),(-5,-1));line('#e361a1',(-5,2),(-3,0))
        poly('#54444d',(-9,-6),(8,-6),(9,-1),(-9,0),border=INK)
        poly('#ef5278',(-2,-7),(5,-7),(5,-1),(-2,-1),border=INK)
        line('#91e6af',(1,-5),(1,-3),width=2)
        line('#f6d34b',(7,-5),(7,-2))
    else:
        poly(NAVY,(-9,-16),(-4,-18),(5,-18),(9,-14),(8,-4),(7,2),(-8,3),border=INK)
        poly(ORANGE,(-8,-15),(-4,-17),(0,-16),(4,-17),(8,-15),(7,-11),(4,-8),(0,-7),(-6,-10),border=INK)
        line('#ffc377',(-6,-14),(-4,-15),(-1,-14))
        line('#863828',(-4,-13),(-2,-10));line('#a84728',(4,-14),(2,-10))
        line('#a8b5b0',(-5,-7),(0,-5),(5,-7))
        line('#718598',(-7,-2),(7,-2),width=2)
        poly('#d5d4c0',(-3,-4),(4,-4),(5,0),(-3,0),border=INK)
        line(ORANGE,(0,-3),(2,-2))
