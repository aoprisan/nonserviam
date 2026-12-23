import cv2,numpy as np,glob
import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';S=ROOT+'assets-src/';O=ROOT+'tex/';rng=np.random.default_rng(4)
rd=lambda f,s=None:(lambda i:cv2.resize(i,(s,s),interpolation=cv2.INTER_AREA) if s else i)(cv2.imread(S+f)[:,:,:3]).astype(np.float32)/255
lum=lambda i:i@np.array([.11,.59,.30],np.float32)
def wb(f,i,q=82):cv2.imwrite(O+f+'.webp',np.clip(i*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def nrm(h,k):
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=1/np.sqrt(dx*dx+dy*dy+1);return np.stack([l*.5+.5,dy*l*.5+.5,dx*l*.5+.5],-1)
def blur(i,s):
    p=int(s*4)|1;q=cv2.copyMakeBorder(i,p,p,p,p,cv2.BORDER_WRAP);return cv2.GaussianBlur(q,(0,0),s)[p:-p,p:-p]
def fbm(n,o=(4,8,16,32,64),seed=0):
    r=np.random.default_rng(seed);out=np.zeros((n,n),np.float32)
    for i,k in enumerate(o):
        g=r.random((k,k)).astype(np.float32);g=np.pad(g,((2,2),(2,2)),'wrap');m=cv2.resize(g,None,fx=n/k,fy=n/k,interpolation=cv2.INTER_CUBIC);c=int(2*n/k);out+=m[c:c+n,c:c+n]*.6**i
    return (out-out.min())/(out.max()-out.min())
rock=rd('rock023.png');face=rd('rockface_d.jpg');conc=rd('g_tls-textures/sidewalk_concrete_Color.png');plas=rd('g_tls-textures/wall_plaster_dirty_Color.png')
norm=lambda i,s=40:i/np.maximum(blur(i,s),.04)
_dz=lambda i:i*.35+lum(i)[...,None]*.65
srcs=[norm(rock),norm(conc),norm(plas),norm(plas),norm(face),norm(conc)]
srcs=[_dz(x) for x in srcs]
def masonry(rows,wmin,wmax,base,gap,bevel,seed,n=1024,irregular=True):
    r=np.random.default_rng(seed);C=np.zeros((n,n,3),np.float32);H=np.zeros((n,n),np.float32);M=np.zeros((n,n),np.float32);ys=np.r_[0,np.cumsum(r.uniform(.8,1.2,rows))];ys=(ys/ys[-1]*n).round().astype(int);wob=(fbm(n,(16,32,64),seed)-.5)
    yy,xx=np.mgrid[0:n,0:n].astype(np.float32)
    for k in range(rows):
        h=ys[k+1]-ys[k];xs=[0]
        while xs[-1]<n-wmin*1.3:xs.append(xs[-1]+r.uniform(wmin,wmax))
        xs=np.round(np.array(xs)/xs[-1]*n).astype(int);off=int(r.integers(0,n))
        for j in range(len(xs)-1):
            w=xs[j+1]-xs[j];s=srcs[r.integers(len(srcs))];a,b=r.integers(0,n,2);cx=np.arange(w)+xs[j]+off;ix=np.ix_(np.arange(ys[k],ys[k+1])%n,cx%n)
            Y,X=np.mgrid[0:h,0:w].astype(np.float32);t=wob[ix]*9;d=np.minimum(np.minimum(X+t,w-X+t),np.minimum(Y+t,h-Y+t));cr=np.minimum(np.minimum(X,w-X)+0,99)+np.minimum(np.minimum(Y,h-Y),99);d=np.minimum(d,(np.minimum(X,w-X)+np.minimum(Y,h-Y))*.62-1)
            m=np.clip((d-gap)/2.5,0,1);e=np.clip((d-gap)/bevel,0,1);p=s[np.ix_((np.arange(h)+a)%n,(np.arange(w)+b)%n)];tn=np.array(base)*r.uniform(.78,1.18)*r.normal(1,.008,3)
            C[ix]=p*tn*(.72+.28*e)[...,None]*m[...,None]+np.array([.052,.058,.066])*(1-m)[...,None]*p;H[ix]=(e*(2-e))*.55*m+r.uniform(0,.12)*m+(lum(p)-1)*.30*(.4+.6*m);M[ix]=m
    return C,H,M
C,H,M=masonry(8,150,300,(.265,.285,.31),2,16,3);stain=fbm(1024,(3,6,12,24,48),9);streak=blur(np.repeat(np.random.default_rng(1).random((1,1024)).astype(np.float32),1024,0),3)
C*=(.62+.6*stain)[...,None];C*=(1-.0*streak)[...,None];wb('wall',C);wb('wall_n',nrm(blur(H,.7),5.5),86)
C,H,M=masonry(5,170,290,(.225,.245,.27),3,10,8);wear=fbm(1024,(3,5,9,18,40),5);C*=(.6+.65*wear)[...,None];wb('floor',C);wb('floor_n',nrm(blur(H,.8),4.2),86);wet=np.clip((fbm(1024,(4,7,13),21)-.42)*3,0,1);R=np.clip(.30+.45*wet+(lum(C)/lum(C).mean()-1)*.10+(1-M)*.25,.12,1);wb('floor_r',np.repeat(cv2.resize(R,(512,512))[...,None],3,2))
g=rd('mud_d.jpg',1024);l=lum(g)[...,None];g=(g*.45+l*.55)*np.array([.62,.72,.70]);wb('ground',g*.75);n=rd('mud_n.png',1024);wb('ground_n',n,86)
s=norm(plas,60)*.5+norm(rock,60)*.5;f=fbm(1024,(4,9,20,50),2)[...,None];moss=np.clip((fbm(1024,(5,11,24,50,90),31)-.55)*5,0,1)[...,None];c=s*np.array([.30,.32,.335])*(.65+.6*f);c=c*(1-moss*.6)+moss*.6*np.array([.085,.15,.125])*s;wb('rock',cv2.resize(c.astype(np.float32),(768,768)));wb('rock_n',nrm(cv2.resize(blur(lum(s),1),(768,768)),6),84)
li=(norm(plas,90)*.55+norm(conc,90)*.45)*np.array([.44,.475,.50])*(.72+.45*f);wb('lime',cv2.resize(li.astype(np.float32),(768,768)));wb('lime_n',nrm(cv2.resize(blur(lum(norm(plas,90)),.8),(768,768)),5),84)
N=512;yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
# cloth: twill weave with slubs
tw=(np.sin((xx+yy)*2*np.pi/8)*.5+.5)*(np.sin((xx-yy)*2*np.pi/8)*.25+.75);sl=blur(np.random.default_rng(2).random((N,N)).astype(np.float32),1.3);mot=fbm(N,(4,9,20,60),7);h=tw*.6+(sl-.5)*2.2;wb('cloth',np.repeat(np.clip(.58+.09*(mot-.5)+.14*(tw-.5)+(sl-.5)*.9,0,1)[...,None],3,2));wb('cloth_n',nrm(h,1.1),84)
# worn steel
mr=lum(rd('g_tls-textures/metal_rusty_paint_Color.png',N));mr=(mr-mr.mean())/mr.std();sc=np.zeros((N,N),np.float32);r=np.random.default_rng(8)
for _ in range(420):
    x,y=r.integers(0,N,2);a=r.uniform(0,6.28);L=r.uniform(10,90);cv2.line(sc,(int(x),int(y)),(int(x+np.cos(a)*L),int(y+np.sin(a)*L)),float(r.uniform(.2,1)),1,cv2.LINE_AA)
wear=fbm(N,(5,11,24,60),4);wb('metal',np.repeat(np.clip(.74+mr*.03+sc*.16+(wear-.5)*.09,0,1)[...,None],3,2));dents=blur(r.random((N,N)).astype(np.float32),7);wb('metal_n',nrm(dents*14-sc*.5+mr*.04,1.2),84);wb('metal_r',np.repeat(np.clip(.36+mr*.05+(wear-.45)*.28+sc*.12,.16,.95)[...,None],3,2))
# brocade: ogee damask, raised gold thread
P=128;u=(xx%P)/P*2*np.pi;v=(yy%(P*2))/(P*2)*2*np.pi;og=np.abs(np.cos(u*.5)*1.0-np.sin(v)*.55);a1=np.minimum(og,np.abs(np.sin(u*.5)+np.sin(v)*.55-0));lin=np.clip(1-np.minimum(og,np.abs(np.cos(u*.5+np.pi/2)+np.sin(v)*.55))*9,0,1)
def rose(cx,cy):
    dx=((xx-cx+P/2)%P)-P/2;dy=((yy-cy+P)%(2*P))-P;rr=np.hypot(dx,dy);an=np.arctan2(dy,dx);return np.clip((24+9*np.cos(an*6)-rr)/3,0,1)*np.clip(np.abs(np.sin(rr*.42))*2,0,1)
pat=np.clip(lin+rose(P/2,P/2)+rose(0,P*1.5),0,1);thr=np.sin(xx*2*np.pi/4)*.5+.5;h=pat*1.5+thr*.35;wb('gold',np.repeat(np.clip(.42+pat*.5+thr*.1+(mot-.5)*.2,0,1)[...,None],3,2));wb('gold_n',nrm(blur(h,.8),1.6),84);wb('gold_r',np.repeat(np.clip(.8-pat*.42,0,1)[...,None],3,2))
# mail: interlinked rings
q=32;H=np.zeros((N,N),np.float32)
for ox,oy,z in((0,0,0),(q/2,q/2,.5)):
    dx=((xx-ox+q/2)%q)-q/2;dy=((yy-oy+q/2)%q)-q/2;d=np.abs(np.hypot(dx,dy)-11.5);t=np.sqrt(np.clip(1-(d/3.6)**2,0,1))*(.75+.25*np.sin(np.arctan2(dy,dx)+z*6));H=np.maximum(H,t*(d<3.6))
wb('mail',np.repeat(np.clip(.12+.8*H**.7,0,1)[...,None],3,2));wb('mail_n',nrm(H,2.6),84)
# leather, horn
v=np.random.default_rng(6).random((900,2))*N;from scipy.spatial import cKDTree
t=cKDTree(np.concatenate([v+[a,b] for a in(-N,0,N) for b in(-N,0,N)]));d,_=t.query(np.c_[xx.ravel(),yy.ravel()],k=2);cell=np.clip((d[:,1]-d[:,0]).reshape(N,N)/6,0,1).astype(np.float32);wb('leather',np.repeat(np.clip(.45+.22*cell+(mot-.5)*.45,0,1)[...,None],3,2));wb('leather_n',nrm(cell+(mot-.5)*2,1.5),84)
# oak planks
W=1024;w=np.zeros((W,W),np.float32);hh=np.zeros((W,W),np.float32);yy2,xx2=np.mgrid[0:W,0:W].astype(np.float32);r=np.random.default_rng(5)
for k in range(6):
    x0,x1=int(k*W/6),int((k+1)*W/6);nz=fbm(W,(2,4,8),40+k);x=xx2[:,x0:x1]-(x0+x1)/2+r.uniform(-60,60);g=np.sqrt(x**2+((yy2[:,x0:x1]-r.uniform(0,W))*.045)**2+30)+nz[:,x0:x1]*46;ring=np.abs(np.sin(g*.23))**.6;fib=blur(r.random((W,x1-x0)).astype(np.float32),.8);fib=cv2.GaussianBlur(fib,(1,61),0);p=ring*.45+(fib-.5)*2.4;e=np.clip(np.minimum(xx2[:,x0:x1]-x0,x1-xx2[:,x0:x1])/5,0,1);w[:,x0:x1]=(.62+.42*(p-.3))*r.uniform(.75,1.15)*(.2+.8*e);hh[:,x0:x1]=p*.35+e*1.3
wb('wood',np.stack([w*.30,w*.44,w*.62],-1)*.62);wb('wood_n',nrm(blur(hh,.8),2.4),84)
# feather card
Hn,Wn=512,128;y,x=np.mgrid[0:Hn,0:Wn].astype(np.float32);t=y/Hn;cx=Wn*(.44+.05*np.sin(t*2.2));wl=Wn*.36*np.sqrt(np.clip(1-((t-.46)/.5)**2,0,1))**.8*(t>.10)+0;wr=wl*1.22;s=np.where(x<cx,(cx-x)/np.maximum(wl,.01),(x-cx)/np.maximum(wr,.01));bar=np.abs(np.sin((y+np.abs(x-cx)*1.5)*.55+fbm(512,(8,16,40),3)[:,:128]*6));a=np.clip((1-s)*9,0,1)*np.clip(1-(s>.72)*(bar<.33)*1.3,0,1)
for yc,sd,wd in((.33,1,.012),(.58,-1,.010),(.74,1,.008)):a*=np.clip(np.abs(t-yc-np.abs(x-cx)/Wn*.35)/wd,0,1)**((np.sign(x-cx)==sd)*1.)
rach=np.clip(1-np.abs(x-cx)/(1+3.2*(1-t)),0,1)*(t<.97)*(t>.0);col=.70+.16*bar-.18*s*0+.10*(1-s.clip(0,1))+rach*.25-(t<.2)*.12;a=np.maximum(np.nan_to_num(a),rach);im=np.dstack([np.clip(col,0,1)]*3+[a]);cv2.imwrite(O+'feather.webp',np.clip(im*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
# hair, neutral so it can be tinted
A=S+'x_ara3d-data/package/assets/textures/'
for f,o in(('hair_long01.png','hair'),('hair_short04.png','hair2')):
    i=cv2.imread(A+f,cv2.IMREAD_UNCHANGED);i=cv2.resize(i,(512,512),interpolation=cv2.INTER_AREA).astype(np.float32)/255;l=lum(i[...,:3]);m=l[i[...,3]>.5].mean();i=np.dstack([np.clip(l/m*.55,0,1)]*3+[i[...,3]]);cv2.imwrite(O+o+'.webp',np.clip(i*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,85])
# skins: 1024, keep only the parts the game shows
def skin(f,o,torso,paint=None):
    i=cv2.imread(A+f);i=cv2.resize(i,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if not torso:
        k=np.zeros((1024,1024),np.float32);k[170:880,640:1020]=1;k[800:1024,0:785]=1;k[0:210,0:780]=1;k=cv2.GaussianBlur(k,(0,0),12)[...,None];i=i*k+(1-k)*i[300:360,860:900].mean((0,1))
    B=np.load(ROOT+'tools/brow.npy');r=np.random.default_rng(1);col,al,ln=paint;lay=np.zeros((4096,4096),np.uint8)
    for b in B:
        b=b[~np.isnan(b).any(1)];n=len(b)
        for _ in range(520):
            k=r.random();j=k*(n-1.001);q=b[int(j)]*(1-j%1)+b[int(j)+1]*(j%1);d=b[min(int(j)+1,n-1)]-b[int(j)];d/=np.linalg.norm(d)+1e-9;nr=np.array([-d[1],d[0]]);w=.0036*(1-.65*k);p=q+nr*r.uniform(-1,1)*w;e=p+(d*r.uniform(.6,1)+nr*r.uniform(-.35,.35))*ln
            cv2.line(lay,tuple(int(x) for x in(p*[1,-1]+[0,1])*4096),tuple(int(x) for x in(e*[1,-1]+[0,1])*4096),255,1,cv2.LINE_AA)
    a=cv2.resize(lay,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255;a=np.clip(a*1.9,0,1)*al;i=i*(1-a)+a*np.array(col)
    wb(o,i,84);print(o,i.shape)
skin('skin_old_caucasian_male_bare.jpg','skin_old',True,((.42,.44,.46),.75,.010));skin('skin_young_caucasian_female_bare.jpg','skin_f',False,((.05,.06,.09),.9,.007));skin('skin_young_caucasian_male_bare.jpg','skin_m',True,((.07,.09,.13),.92,.009))
