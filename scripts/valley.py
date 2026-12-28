# New procedural illustration, plotted directly from a field of heights and starlight
import numpy as np
from scipy.ndimage import zoom, gaussian_filter1d
from PIL import Image,ImageDraw
rng=np.random.default_rng(447)
W,H=3600,1160
Y,X=np.mgrid[:H,:W].astype('f')/2
X-=W/4
def noise(size,h=H,w=W):
 a,b=int(h/size)+1,int(w/size)+1
 return zoom(rng.normal(size=(a,b)).astype('f'),(h/a,w/b),order=3)
def mix(a,b,x):return a+(np.array(b,dtype='f')-a)*np.clip(x,0,1)[...,None]
def color(x,rgb):return x[...,None]*np.array(rgb,dtype='f')
def exp(x):return np.exp(-x*x)
def frac(scale,p=1,levels=7):
 return sum(noise(scale*2**(-i))*p**i for i in range(levels))
x=np.abs(X)
cloud=frac(340,.65,8)
# broken clouds floating above the horizon
dust=exp((Y-192-.16*X-16*cloud)/74)
heights=Y+.12*x
sky=color(np.ones_like(x),(11,11,19))
sky+=color(exp((heights-275)/160),(21,20,39))
sky+=color(exp((heights-347)/84),(69,44,59))
sky+=color(exp((heights-318)/86)*cloud,(4,4,6))
sky+=color(exp((Y-241)/110)*exp(X/210),(58,30,17))
sky+=color(dust*np.maximum(cloud+1.8,0),(4,4,8))
sky+=color(exp((Y-159)/115)*exp(X/192),(12,8,4))
sky+=color(exp((heights-330)/65)*noise(28,h=H,w=W//12).repeat(12,axis=1),(2,1,1))
for i in range(6200):
 a=rng.integers(W);b=rng.integers(1,720)
 s=rng.uniform(.45,1.65);v=rng.uniform(25,174)
 if i>3800:
  if dust[b,a]<rng.random():continue
  s*=.73
 if i<80:s*=1.55;v*=1.55
 sl=np.s_[max(0,b-9):b+10,max(0,a-9):a+10]
 r2=((X[sl]+900)*2-a)**2+(2*Y[sl]-b)**2
 sky[sl]+=color(v*(np.exp(-r2/s**2)+.09*np.exp(-r2/20)),[1,.9,.75] if i%3 else [.73,.77,1])
im=sky.copy()
# Distant ridges recede towards the center. Render broken strata on the lit faces
a=np.arange(W)/2-900
u=abs(a)/900
for k in range(6):
 n=360
 z=np.arange(n)[:,None]/2
 offset=[0,60,-40,65,0,-30][k]
 level=303+41*k-u*(170+13*k)+13*np.sin(a/96+k)
 base=level+offset*.3
 t=base+z*.93+((z-50)/9)**2
 t+=sum(noise(s,n,W)*v for s,v in [(240,37),(108,16),(46,8),(19,4),(8,2),(3,1)])
 t=base+(t-base)*(.22+u)
 slope=np.gradient(gaussian_filter1d(t,1.3),axis=1)*np.sign(a)
 dt=np.gradient(t,axis=0)
 light=np.clip(.25+.43*slope+.13*dt,0,1)
 light*=np.clip(1.4-z/115,.01,1)
 shade=[(72,54,77),(55,44,70),(40,33,57),(25,23,41),(14,15,29),(10,10,19)][k]
 gold=[(80,51,45),(85,59,54),(92,64,56),(70,49,47),(52,36,34),(20,18,22)][k]
 ridge=np.round(2*t).astype('i')
 horizon=np.clip(ridge.min(axis=0),0,H-1)
 # map each visible surface onto the sky
 depth=np.full((H,W),-1,dtype='i')
 for j,row in enumerate(ridge):
  depth[np.clip(row,0,H-1),np.arange(W)]=j
 depth=np.maximum.accumulate(depth,axis=0)
 c=np.array(shade,'f')+color(.25*light+.7*light**2*(np.arange(n)[:,None]%3==0)+.42*(np.abs(dt)>2)*light,gold)
 area=depth>=0
 iy,ix=np.where(area)
 im[area]=c[depth[area],ix]
 im=mix(im,[(116,82,103),(107,74,97),(72,56,81),(34,30,51),(15,14,25),(11,11,18)][k],np.clip((Y-horizon/2)/105,0,.68)*area)
 if k>=3:
  image=Image.fromarray(np.uint8(im.clip(0,255)))
  d=ImageDraw.Draw(image)
  for j in range(2700):
   xx=rng.integers(W)
   yy=horizon[xx]+rng.integers(0,22)
   ht=(k-2)*rng.uniform(4,23)*(.1+u[xx]**1.7)
   col=tuple(max(6,q-rng.integers(1,7)) for q in shade)
   d.line((xx,yy,xx,yy-ht),fill=col)
   for v in rng.random(20):
    for side in [1,-1]:
     y=yy-ht+v*ht
     d.line((xx,y,xx+side*rng.uniform(.03,.19)*ht*v,y+ht*.12),fill=col,width=2)
  im=np.array(image,dtype='f')
im=mix(im,[12,12,18],np.clip((Y-276+x*-.15)/142,0,1)**1.45)
im=mix(im,[12,12,18],np.clip((Y-420)/145,0,1))
im+=color(rng.normal(size=(H,W)),[3.3,3.2,3.5])
Image.fromarray(np.uint8(im.clip(0,255))).save("web/art/valley.webp",quality=89)
