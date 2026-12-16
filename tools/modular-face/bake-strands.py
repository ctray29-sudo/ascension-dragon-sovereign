"""Bake macro-normalized lateral deviations from authored guides into four lock tiles."""
import argparse, json
from pathlib import Path
import numpy as np
from PIL import Image

p=argparse.ArgumentParser()
p.add_argument('guides',type=Path);p.add_argument('dest',type=Path)
a=p.parse_args()
guides=json.loads(a.guides.read_text())['guides']['long hair main']
src=[np.asarray(g) for g in guides if len(g)>=6]
assert len(src)>70
width,height=128,512
long=np.linspace(0,1,height)
x=np.linspace(0,1,width)[None,:]
yy=long[:,None]
rng=np.random.default_rng(451)
out=np.zeros((height,width*4,4),np.uint8)
directions=np.zeros((height,width*4,3),np.uint8)
picks=rng.permutation(len(src))[:96]
assert len(picks)==96
for tile in range(4):
    trans=np.ones((height,width))
    clr=np.zeros((height,width,3))
    slope=np.zeros((height,width))
    mass=np.zeros((height,width))
    for lane,idx in enumerate(picks[tile*24:(tile+1)*24]):
        q=src[idx]
        d=np.r_[0,np.linalg.norm(np.diff(q,axis=0),axis=1).cumsum()]
        if d[-1]<.001: raise ValueError('Degenerate guide')
        d/=d[-1]
        lateral=q[:,0]+.35*q[:,1]
        residual=lateral-np.interp(d,[0,.3,.65,1],np.interp([0,.3,.65,1],d,lateral))
        res=np.interp(long,d,residual)
        # Preserve fine guide bends while removing the silhouette-scale sweep.
        res/=max(np.max(np.abs(res)),.007)
        center=(lane+.5)/24+.009*rng.normal()+.019*res
        wh=rng.uniform(.0055,.018)
        tip=rng.uniform(.68,1.15)
        root=rng.uniform(-.13,.065)
        cover=np.exp(-((x-center[:,None])/wh)**2)
        cover*=np.clip((yy-root)/.09,0,1)*np.clip((tip-yy)/.14,0,1)*.84
        pigment=np.array([60,37,25])*rng.uniform(.64,1.31)+rng.uniform(-2,2)
        clr+=cover[:,:,None]*pigment
        slope+=cover*np.gradient(center,long)[:,None]
        mass+=cover
        trans*=1-cover
    color=np.round(clr/np.maximum(mass[:,:,None],.0001))
    coverage=(1-trans)*np.clip(np.minimum(x,1-x)/.085,0,1)
    off=slice(tile*width,(tile+1)*width)
    out[:,off,:3]=np.clip(color,0,255).astype(np.uint8)
    out[:,off,3]=np.round(coverage*255).astype(np.uint8)
    directions[:,off,0]=np.uint8(np.clip(.5+.6*slope/np.maximum(mass,.0001),0,1)*255)
    directions[:,off,1]=128
    directions[:,off,2]=255
a.dest.mkdir(parents=True,exist_ok=True)
Image.fromarray(out[::-1]).save(a.dest/'guide-coverage.png')
Image.fromarray(directions[::-1]).save(a.dest/'guide-direction.png')
print(f'{len(src)} usable guides, {len(picks)} sampled; atlas {4*width}x{height}; nonzero covered pixels {np.count_nonzero(out[:,:,3])}')
