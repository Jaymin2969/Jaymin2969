import numpy as np
from skimage.measure import marching_cubes
from pathlib import Path
# Sculpt one continuous skin surface with tapered phalanges and asymmetric palm pads.
step=.012
origin=np.array([-.57,.10,-.63])
x,y,z=np.ogrid[-.57:.51:step,.10:.605:step,-.63:1.10:step]
field=np.full((len(x),y.shape[1],z.shape[2]),1.)
def union(d,k):
 global field
 field=np.minimum(field,d)-np.maximum(k-abs(field-d),0)**2/(4*k)
def oval(p,r,k=.04):
 a,b,c=r
 union((np.sqrt(((x-p[0])/a)**2+((y-p[1])/b)**2+((z-p[2])/c)**2)-1)*min(a,b,c),k)
def bone(p,q,a,b,k=.025,sy=1):
 X,Y,Z=x-p[0],(y-p[1])/sy,z-p[2]
 u,v,w=(np.array(q)-p)/[1,sy,1]
 t=np.clip((X*u+Y*v+Z*w)/(u*u+v*v+w*w),0,1)
 union(np.sqrt((X-u*t)**2+(Y-v*t)**2+(Z-w*t)**2)-a-(b-a)*t,k)
bone([.055,.316,.56],[.174,.328,.97],.178,.216,.04,.69)
oval([.027,.337,.31],[.244,.098,.34],.064)
oval([-.108,.32,.325],[.138,.103,.21],.044)
oval([.163,.327,.245],[.115,.077,.257],.036)
joints=[]
for i,(a,spread,length,r) in enumerate([(-.191,-.080,.46,.057),(-.056,-.023,.54,.061),(.075,.033,.50,.055),(.196,.092,.397,.047)]):
 Z=[.061,.037,.057,.104][i];h=[.366,.377,.365,.344][i]
 p=[a,h,Z];q=[a+spread*.55,h+.024,Z-length*.47];s=[a+spread*.84,.318,Z-length*.775];e=[a+spread,.246,Z-length*.94]
 joints.append((p,q,s,e,r))
 bone([a*.55+.04,.333,.438],p,r*1.25,r*1.13,.039,.9)
 bone([a*.51+.05,.40,.39],[a,h+.057,Z+.022],.013,.018,.01)
 bone(p,q,r*1.04,r*.94,.018)
 oval(q,[r*1.015,r,r*1.06],.007)
 bone(q,s,r*.91,r*.81,.014)
 bone(s,e,r*.83,r*.818,.01)
 oval(e,[r*.8,r*.826,r*.82],.009)
p=[-.139,.309,.426];q=[-.241,.284,.326];s=[-.312,.246,.254];e=[-.384,.231,.217]
joints.append((p,q,s,e,.064))
bone(p,q,.094,.072,.05)
bone(q,s,.076,.059,.024)
bone(s,e,.056,.052,.015)
vertices,faces,_,_=marching_cubes(field,0,spacing=(step,)*3,gradient_direction='ascent')
vertices+=origin
# smooth normals while keeping webbing
i,j=np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]]).T
for _ in range(3):
 avg=np.array([np.bincount(i,weights=v[j])/np.bincount(i) for v in vertices.T]).T
 vertices+=.4*(avg-vertices)
dists=[]
for p,q,s,e,r in joints:
 dists.append(np.minimum.reduce([np.linalg.norm(vertices-(np.array(a)*(1-t)+np.array(b)*t),axis=1) for a,b in zip([p,q,s],[q,s,e]) for t in np.linspace(0,1,6)]))
index=np.argmin(dists,axis=0)
print(len(vertices),len(faces))
assert len(vertices)<65535
out=Path(__file__).resolve().parents[1]/'site'/'hand.bin'
with out.open('wb') as f:
 np.array([len(vertices)],dtype='<u4').tofile(f)
 np.column_stack([vertices*24000,index]).round().astype('<i2').tofile(f)
 faces.astype('<u2').tofile(f)
import json
