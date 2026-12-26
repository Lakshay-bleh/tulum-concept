"""cuts the web fonts down to what the page needs: python tools/fonts.py FOLDER_WITH_TTFS"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
L=[*range(32,127),0xa0,0xb7,0xe9,0x2013,0x2018,0x2019,0x201c,0x201d,0x2026]
for src,dst in(('Anybody%5Bwdth,wght%5D','anybody'),('SchibstedGrotesk%5Bwght%5D','schibsted')):
    f=TTFont(f'{sys.argv[1]}/{src}.ttf');o=subset.Options();o.flavor='woff2';o.layout_features=['*'];o.hinting=False
    s=subset.Subsetter(o);s.populate(unicodes=L);s.subset(f);subset.save_font(f,f'src/fonts/{dst}.woff2',o)
