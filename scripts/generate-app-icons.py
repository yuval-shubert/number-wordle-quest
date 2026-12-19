"""Dependency-free PNG icons matching public/icon.svg; run with python3."""
from pathlib import Path
import struct
import zlib
ROOT = Path(__file__).resolve().parents[1] / 'public'

def distance(x,y,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]
    t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)))
    return ((x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2)**.5

def chunk(name,data):
    return struct.pack('!I',len(data))+name+data+struct.pack('!I',zlib.crc32(name+data)&0xffffffff)

def icon(size,name):
    rows=[]
    lines=[((48,45),(127,134)),((55,55),(48,126)),((124,52),(112,81))]
    for py in range(size):
        row=bytearray([0])
        for px in range(size):
            x,y=(px+.5)*180/size,(py+.5)*180/size
            is_ink=any(distance(x,y,a,b)<8 for a,b in lines) or (x-139)**2+(y-35)**2<81
            row.extend((245,217,128) if is_ink else (48,79,64))
        rows.append(row)
    data=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',size,size,8,2,0,0,0))
    data+=chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
    (ROOT/name).write_bytes(data)

for size,name in [(180,'apple-touch-icon.png'),(192,'icon-192.png'),(512,'icon-512.png')]:
    icon(size,name)
