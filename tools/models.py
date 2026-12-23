# Builds the game's characters from MakeHuman's CC0 base mesh: morph, dress, skin to 11 bones, pack.
import numpy as np, json, gzip, struct, sys
import os,base64;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';S=ROOT+'assets-src/'; MH=S+'mh/makehuman/data/'; PK=S+'x_ara3d-data/package/assets/proxies/'
rng=np.random.default_rng(3)
V=[];VT=[];F=[];FT=[];G=[];g=''
for l in open(MH+'3dobjs/base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:3]=='vt ':VT.append([float(x) for x in l.split()[1:3]])
    elif l[:2]=='g ':g=l.split()[1]
    elif l[:2]=='f ':
        p=[x.split('/') for x in l.split()[1:]];F.append([int(x[0])-1 for x in p]);FT.append([int(x[1])-1 for x in p]);G.append(g)
V=np.array(V);VT=np.array(VT);G=np.array(G);F=np.array([f if len(f)==4 else f+[f[2]] for f in F]);FT=np.array([f if len(f)==4 else f+[f[2]] for f in FT])
rig=json.load(open(MH+'rigs/default.mhskel'));wts=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
B=['hip','torso','head','armL','armR','foreL','foreR','legL','legR','shinL','shinR'];BI={b:i for i,b in enumerate(B)}
def bmap(n):
    s='L' if n.endswith('.L') else 'R'
    if n in('root','spine05','spine04') or n.startswith('pelvis'):return 'hip'
    if n.startswith(('spine','clavicle','shoulder','breast')):return 'torso'
    if n.startswith('upperarm'):return 'arm'+s
    if n.startswith(('lowerarm','wrist','metacarpal','finger')):return 'fore'+s
    if n.startswith('upperleg'):return 'leg'+s
    if n.startswith(('lowerleg','foot','toe')):return 'shin'+s
    return 'head'
W=np.zeros((len(V),11));RAW={}
for b,l in wts.items():
    a=np.array(l);i=a[:,0].astype(int);RAW[b]=(i,a[:,1]);W[i,BI[bmap(b)]]+=a[:,1]
bad=W.sum(1)<.01
W[~bad]/=W[~bad].sum(1,keepdims=True)
body=G=='body';tight=G=='helper-tights'
if bad.any(): # nearest weighted vertex
    from scipy.spatial import cKDTree
    t=cKDTree(V[~bad]);W[bad]=W[~bad][t.query(V[bad])[1]]
def target(p,v,w=1):
    for l in open(MH+'targets/'+p+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();v[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
def smooth(e0,e1,x):t=np.clip((x-e0)/(e1-e0),0,1);return t*t*(3-2*t)
def vn(p,f):
    n=np.zeros_like(p);a=p[f[:,1]]-p[f[:,0]];b=p[f[:,2]]-p[f[:,0]];c=np.cross(a,b)
    for k in range(f.shape[1]):np.add.at(n,f[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def rotm(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def frm(d): # rotation taking -y to d
    a=np.array([0,-1.,0]);d=d/np.linalg.norm(d);c=np.cross(a,d);s=np.linalg.norm(c);return np.eye(3) if s<1e-6 else rotm(c,np.arctan2(s,a@d))
def noise2(x,y,s=0):return (np.sin(x*1.7+s)+np.sin(x*2.9+y*1.3+s*2.1)+np.sin(y*2.3-x*.7+s*.7)+np.sin(x*5.1-y*3.1+s*1.3)*.5)/3.5
class Ch:
    def __init__(s,sex,age,mus,wt,curl=(65,75,45),curlL=(22,30,20),extra=(),scale=1.):
        v=V.copy();target(f'macrodetails/caucasian-{sex}-{age}',v);target(f'macrodetails/universal-{sex}-{age}-{mus}muscle-{wt}weight',v)
        for t,w in extra:target(t,v,w)
        v/=10;v*=scale;y0=v[F[body].ravel(),1].min();v[:,1]-=y0;s.v=v
        J=lambda n:v[rig['joints'][n]].mean(0);H=lambda b:J(rig['bones'][b]['head']);s.H=H;s.parts=[]
        for sd,c in(('L',curlL),('R',curl)):
            k=H(f'finger3-1.{sd}')-H(f'wrist.{sd}');ac=H(f'finger2-1.{sd}')-H(f'finger5-1.{sd}');ac/=np.linalg.norm(ac)
            sg=1 if (rotm(ac,.5)@k)[1]<k[1] else -1;pn=rotm(ac,sg*np.pi/2)@(k/np.linalg.norm(k));s.__dict__['palm'+sd]=H(f'wrist.{sd}')*.42+H(f'finger3-1.{sd}')*.58+pn*.038;s.__dict__['tips'+sd]=[]
            src=v.copy()
            for f in range(1,6):
                M=np.eye(4);acc=[]
                for j in range(1,4):
                    b=f'finger{f}-{j}.{sd}';a=np.radians(c[j-1])*(.45 if f==1 else 1);ax=ac if f>1 else ac+.6*k/np.linalg.norm(k);R=rotm(ax,sg*a);p=J0(src,b);T=np.eye(4);T[:3,:3]=R;T[:3,3]=p-R@p;M=M@T;acc.append((b,M.copy(),None))
                    
                for b,m,_ in acc:
                    i,w=RAW[b];q=src[i]@m[:3,:3].T+m[:3,3];v[i]+=(q-src[i])*w[:,None]
                b,m,_=acc[-1];i,w=RAW[b];top=J0(src,b);tl=src[rig['joints'][rig['bones'][b]['tail']]].mean(0);d=m[:3,:3]@(tl-top);s.__dict__['tips'+sd].append((m[:3,:3]@tl+m[:3,3],d/np.linalg.norm(d)))
        hy=(H('upperleg01.L')[1]+H('upperleg01.R')[1])/2
        P={'hip':np.array([0,hy+.03,H('spine05')[2]]),'torso':H('spine03')*[0,1,1],'head':H('neck02')*[0,1,1]}
        for a in'LR':P['arm'+a]=H('upperarm01.'+a);P['fore'+a]=H('lowerarm01.'+a);P['leg'+a]=H('upperleg01.'+a)*[1,1,1];P['shin'+a]=H('lowerleg01.'+a)
        s.P=P;s.R={b:np.eye(3) for b in B}
        for a in'LR':s.R['arm'+a]=frm(P['fore'+a]-P['arm'+a]);s.R['fore'+a]=frm(H('wrist.'+a)-P['fore'+a]);s.R['leg'+a]=frm(P['shin'+a]-P['leg'+a]);s.R['shin'+a]=frm(H('foot.'+a)-P['shin'+a])
        s.top=v[F[body].ravel(),1].max();s.bodyv=np.unique(F[body])
    def add(s,p,f,w,mat,uv,col=(1,1,1),glow=0,sway=0,n=None):
        p=np.asarray(p,float);f=np.asarray(f)
        if f.shape[1]==4:
            t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);f=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
        if n is None:n=vn(p,f)
        c=np.broadcast_to(np.asarray(col,float),(len(p),3));sc=lambda x:np.broadcast_to(np.asarray(x,float),(len(p),))
        s.parts.append(dict(p=p,n=n,uv=np.asarray(uv,float),w=np.asarray(w,float),f=f,m=mat,c=c,g=sc(glow),s=sc(sway)))
    def skin(s,keep,col=(1,1,1),glow=0):
        f=F[body];ft=FT[body];m=keep[f].all(1);f=f[m];ft=ft[m];n=vn(s.v,F[body])
        key=f.ravel().astype(np.int64)*100000+ft.ravel();u,inv=np.unique(key,return_inverse=True);vi=u//100000;ti=u%100000
        c=col if not callable(col) else col(s.v[vi]);s.add(s.v[vi],inv.reshape(f.shape),W[vi],'skin',np.c_[VT[ti,0],1-VT[ti,1]],c,glow,0,n[vi])
    def bone(s,*b):return W[:,[BI[x] for x in b]].sum(1)
    def eyes(s,iris,glow=0):
        for a in'LR':
            b='helper-'+a.lower()+'-eye';i=np.unique(F[G==b]);c=s.v[i].mean(0);r=(s.v[i][:,1].max()-s.v[i][:,1].min())/2
            nu,nv=18,12;th=np.linspace(0,np.pi*.62,nv);ph=np.linspace(0,2*np.pi,nu,endpoint=False);T,Q=np.meshgrid(th,ph,indexing='ij');d=np.stack([np.sin(T)*np.cos(Q),np.sin(T)*np.sin(Q),np.cos(T)],-1).reshape(-1,3)
            f=[[i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu] for i in range(nv-1) for j in range(nu)];w=np.zeros((len(d),11));w[:,2]=1
            t=T.ravel();col=np.where((t<.17)[:,None],[.01,.01,.01],np.where((t<.46)[:,None],np.array(iris),np.where((t<.52)[:,None],np.array(iris)*.3,[.62,.56,.52])))
            s.add(c+d*r*.985,f,w,'plain',np.zeros((len(d),2)),col,np.where((t>.16)&(t<.5),glow,0))
    def proxy(s,name,mat,col=(1,1,1),off=0.,keep=None,sway=None):
        d=gzip.decompress(open(PK+name+'.pack','rb').read());n=struct.unpack('<I',d[4:8])[0];h=json.loads(d[8:8+n]);base=8+n;base+=(-base)%4 if False else 0;A={}
        for a in h['arrays']:A[a['name']]=np.frombuffer(d[base+a['offset']:],dtype={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2'}[a['type']],count=a['length'])
        r=A['refs'].reshape(-1,3).astype(int);w=A['weights'].reshape(-1,3);o=A['offsets'].reshape(-1,3).copy();v=s.v
        for k in range(3):
            q=h['meta']['scale'][k];o[:,k]*=abs(v[q[0],k]-v[q[1],k])/q[2]
        p=(v[r]*w[:,:,None]).sum(1)+o;uvn=[k for k in A if k.lower().startswith('uv')][0];uv=A[uvn].reshape(-1,2);fv=A['faceVerts'].reshape(-1,4).astype(int);fu=A['faceUVs'].reshape(-1,4).astype(int)
        key=fv.ravel().astype(np.int64)*100000+fu.ravel();u,inv=np.unique(key,return_inverse=True);vi=u//100000;ti=u%100000;ww=np.zeros((len(p),11));hy=s.P['head'][1]
        t=smooth(hy+.06,hy-.12,p[:,1])*.85;ww[:,2]=1-t;ww[:,1]=t;nn=vn(p,fv)
        if off:p=p+nn*off
        s.add(p[vi],inv.reshape(fv.shape),ww[vi],mat,np.c_[uv[ti,0],1-uv[ti,1]],col,0,(smooth(hy,hy-.3,p[:,1])*.02)[vi],nn[vi])
    def shell(s,mask,off,it,mat,col,uvs=7,crumple=0,sway=0,src=None):
        f=F[tight if src is None else src];f=f[mask[f].all(1)];u,inv=np.unique(f,return_inverse=True);f=inv.reshape(f.shape);p=s.v[u].copy();n0=vn(p,f)
        E=np.concatenate([f[:,[a,b]] for a,b in((0,1),(1,2),(2,3),(3,0))]);E=np.concatenate([E,E[:,::-1]]);deg=np.maximum(np.bincount(E[:,0],minlength=len(p)),1)[:,None]
        p+=n0*off
        for _ in range(it):
            q=np.zeros_like(p);np.add.at(q,E[:,0],p[E[:,1]]);p=p*.45+q/deg*.55
        if it:p+=vn(p,f)*off*.35
        # subdivide once for smoother silhouettes
        n=vn(p,f)
        if crumple:p+=n*(noise2(p[:,0]*38+p[:,1]*16,p[:,1]*44+p[:,2]*20)*crumple)[:,None];n=vn(p,f)
        th=np.arctan2(p[:,0],p[:,2]);s.add(p,f,W[u],mat,np.c_[th*.16*uvs,p[:,1]*uvs],col,0,sway,n);return p,f
    def skirt(s,y1,y0,flare,folds,amp,mat,col,seg=110,rows=34,off=.015,rag=0,sway=.012,arc=(0,2*np.pi),uvs=6,seed=0,stiff=0,hem=None,minr=0,legs=.8):
        i=s.bodyv;b=s.v[i];sel=W[i][:,[BI[x] for x in('hip','torso','legL','legR','shinL','shinR')]].sum(1)>.6;b=b[sel];cz=s.P['hip'][2]
        th=np.linspace(*arc,seg);full=abs(arc[1]-arc[0]-2*np.pi)<1e-6;ys=np.linspace(y1,y0,rows);R=np.zeros((rows,seg));d=np.c_[np.sin(th),np.cos(th)]
        for r,y in enumerate(ys):
            q=b[abs(b[:,1]-y)<.035]
            R[r]= ((q[:,[0,2]]-[0,cz])@d.T).max(0) if len(q) else R[r-1]
        R=np.maximum.accumulate(R,0)+off;R=np.maximum(R,minr);t=np.linspace(0,1,rows)[:,None];R=R+flare*t**1.15
        k=np.random.default_rng(seed+5);ph=k.uniform(0,6.28,6);T=np.broadcast_to(th,(rows,seg));dr=.5*np.sin(T*2+ph[4])+.35*np.sin(t*3+ph[5])
        w1=np.abs(np.sin(folds*.5*T+ph[0]+dr))**.7;w2=np.abs(np.sin(folds*.83*.5*T+ph[1]-dr*1.4))**.8;fo=(w1*.65+w2*.35-.5);A=amp*(.12+.88*t**.8);R=R+fo*A*(1-stiff)
        y=np.broadcast_to(ys[:,None],(rows,seg)).copy()
        if rag:y[-6:]+=(np.linspace(0,1,6)[:,None])*(np.abs(noise2(th*9,th*3,seed))*rag)[None]
        p=np.stack([R*np.sin(T),y,cz+R*np.cos(T)],-1).reshape(-1,3);n=seg;f=[]
        for r in range(rows-1):
            for j in range(seg-1):f.append([r*n+j,(r+1)*n+j,(r+1)*n+j+1,r*n+j+1])
        L=legs*smooth(.05,.75,t);sd=smooth(-.75,.75,np.sin(T)*np.minimum(1,R/.12));kn=smooth(s.P['shinL'][1]+.1,s.P['shinL'][1]-.12,y)*.45;w=np.zeros((rows,seg,11));w[...,0]=1-L;w[...,7]=L*sd*(1-kn);w[...,9]=L*sd*kn;w[...,8]=L*(1-sd)*(1-kn);w[...,10]=L*(1-sd)*kn
        ao=np.clip(.55+fo*.9,.3,1)*(1-.25*(t<.03));c=(np.asarray(col)[None,None]*(1-(1-ao)*(.3+.7*t))[...,None])
        if hem is not None:c=np.where((t>1-hem[0])[...,None],np.asarray(hem[1])[None,None]*ao[...,None],c)
        nn=vn(p,np.array(f))
        if full:
            q=nn.reshape(rows,seg,3);m=q[:,0]+q[:,-1];m/=np.linalg.norm(m,axis=1,keepdims=True);q[:,0]=q[:,-1]=m;nn=q.reshape(-1,3)
        uv=np.stack([T*uvs*.2,y*uvs],-1).reshape(-1,2);s.add(p,f,w.reshape(-1,11),mat,uv,c.reshape(-1,3),0,(np.broadcast_to(t,(rows,seg))**1.5*sway).ravel(),nn)
    def tube(s,pts,rad,mat,col,w,seg=18,uvs=6,fold=0,glow=0,ell=None,sway=0,seed=0,cap=False):
        pts=np.asarray(pts,float);n=len(pts);rad=np.broadcast_to(rad,(n,));p=[];tg=np.gradient(pts,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);up=np.array([0,0,1.]) if abs(tg[0][2])<.9 else np.array([1.,0,0]);a=np.cross(tg[0],up);a/=np.linalg.norm(a);th=np.linspace(0,2*np.pi,seg);ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];C=[]
        for i in range(n):
            a=a-tg[i]*(a@tg[i]);a/=np.linalg.norm(a);b=np.cross(tg[i],a);t=i/(n-1);fo=(np.abs(np.sin(th*4.+seed+t*2))-.5)*fold*t+noise2(th*2,np.full(seg,ln[i]*40),seed)*fold*.35;r=rad[i]+fo;e=np.zeros(3) if ell is None else np.asarray(ell)*t**2;ctr=pts[i]+e*0
            ring=ctr+np.outer(np.cos(th)*r,a)+np.outer(np.sin(th)*r,b)
            if ell is not None:ring=ring+np.outer(np.clip((ring-ctr)@(np.asarray(ell)/np.linalg.norm(ell)),0,1)/max(rad[i],1e-4),np.asarray(ell))*t**2
            p.append(ring);C.append(np.clip(.8+fo/max(fold,1e-4)*.4,.45,1) if fold else np.ones(seg))
        p=np.array(p);f=[[i*seg+j,i*seg+j+1,(i+1)*seg+j+1,(i+1)*seg+j] for i in range(n-1) for j in range(seg-1)]
        ww=np.zeros((n,11))
        if isinstance(w,str):ww[:,BI[w]]=1
        else:ww=np.asarray(w)
        q=p.reshape(-1,3);nn=vn(q,np.array(f));m=nn.reshape(n,seg,3);z=m[:,0]+m[:,-1];z/=np.maximum(np.linalg.norm(z,axis=1,keepdims=True),1e-9);m[:,0]=m[:,-1]=z
        if ((q-np.repeat(pts,seg,0))*nn).sum()<0:nn=-nn;f=np.array(f)[:,::-1]
        c=np.asarray(col)[None]*np.array(C).reshape(-1,1);s.add(q,f,np.repeat(ww,seg,0),mat,np.c_[np.tile(th*.16*uvs*np.mean(rad)/.1,n),np.repeat(ln,seg)*uvs],c,np.repeat(np.broadcast_to(glow,(n,)),seg),np.repeat(np.broadcast_to(sway,(n,)),seg),nn)
    def sleeve(s,a,r0,r1,mat,col,ext=0.,fold=.012,bell=None,start=0.,n=22):
        A,E_,H=s.P['arm'+a],s.P['fore'+a],s.H('wrist.'+a);H=H+(H-E_)/np.linalg.norm(H-E_)*ext;l1=np.linalg.norm(E_-A);l2=np.linalg.norm(H-E_);L=l1+l2;t=np.linspace(start,1,n);p=[];w=np.zeros((n,11))
        for i,x in enumerate(t):
            d=x*L;p.append(A+(E_-A)*d/l1 if d<l1 else E_+(H-E_)*(d-l1)/l2);k=smooth(l1-.06,l1+.06,d);w[i,BI['arm'+a]]=1-k;w[i,BI['fore'+a]]=k
        r=r0+(r1-r0)*t**2.2;s.tube(p,r,mat,col,w,26,6,fold,0,bell,smooth(.6,1,t)*.01,seed=3 if a=='L' else 1)
    def lathe(s,prof,ctr,mat,col,bone,seg=36,sq=1.,arc=(0,2*np.pi),fold=(0,0),uvs=6,glow=0,rot=None,sway=0,w=None):
        prof=np.asarray(prof,float);th=np.linspace(*arc,seg);T,_=np.meshgrid(th,prof[:,0]);t=np.linspace(0,1,len(prof))[:,None];fo=(np.abs(np.sin(T*fold[0]*.5+np.sin(T*2)*.6))-.5)*fold[1]*t;r=prof[:,:1]+fo
        p=np.stack([r*np.sin(T),np.broadcast_to(prof[:,1:],T.shape),r*np.cos(T)*sq],-1).reshape(-1,3);n=seg;f=np.array([[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j] for i in range(len(prof)-1) for j in range(n-1)]);nn=vn(p,f)
        out=(p*[1,0,1]*nn).sum()
        if out<0:nn=-nn;f=f[:,::-1]
        if abs(arc[1]-arc[0]-2*np.pi)<1e-6:
            q=nn.reshape(-1,seg,3);m=q[:,0]+q[:,-1];m/=np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9);q[:,0]=q[:,-1]=m
        if rot is not None:p=p@np.asarray(rot).T;nn=nn@np.asarray(rot).T
        ww=np.zeros((len(p),11))
        if w is not None:ww=w(p+ctr)
        else:ww[:,BI[bone]]=1
        ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))]
        ao=np.clip(.75+fo/max(fold[1],1e-5)*.5,.4,1) if fold[1] else np.ones_like(T)
        s.add(p+ctr,f,ww,mat,np.stack([T*uvs*.16*max(prof[:,0].max()/.16,.5),np.broadcast_to(ln[:,None]*uvs,T.shape)],-1).reshape(-1,2),np.asarray(col)*ao.reshape(-1,1),glow,(np.broadcast_to(t**2,T.shape)*sway).ravel(),nn)
    def spike(s,p,d,l,r,mat,col,bone,bend=None,glow=0,n=8,seg=8):
        d=np.asarray(d,float);d/=np.linalg.norm(d);t=np.linspace(0,1,n);b=np.zeros(3) if bend is None else np.asarray(bend,float);s.tube(np.asarray(p)+np.outer(t*l,d)+np.outer(t**2,b),r*(1-t)**.8+.0008,mat,col,bone,seg,6,0,np.broadcast_to(glow,(n,)) if np.isscalar(glow) else glow)
    def pauldron(s,a,mat,col,r=.1,trim=None,k=3):
        c=s.P['arm'+a];d=1 if a=='L' else -1;ax=rotm(np.array([0,0,1.]),-d*.75)
        for i in range(k):
            R=r*(1-.13*i);y=-i*.042;ph=np.linspace(.02,1.25 if i==0 else 1.2,10);prof=np.c_[np.sin(ph)*R,np.cos(ph)*R*.8] if i==0 else np.c_[R*np.linspace(.96,1.02,4),np.linspace(.03,-.035,4)]
            o=c+ax@np.array([0,y+(.02 if i==0 else .0),0])+np.array([d*.006,.015,0]);s.lathe(prof,o,mat,col,'arm'+a if i else ('arm'+a),26,1.08,rot=ax)
            if trim is not None:
                e=prof[-1];s.lathe(np.array([[e[0]*.99,e[1]+.006],[e[0]*1.035,e[1]+.003],[e[0]*1.035,e[1]-.004],[e[0]*.99,e[1]-.006]]),o,'metal',trim,'arm'+a,26,1.08,rot=ax)
    def out(s):
        P=s.P;return dict(joints={b:[round(float(x),4) for x in P[b]] for b in B},rot={b:[round(float(x),5) for x in s.R[b].ravel()] for b in B},palmL=s.palmL.tolist(),palmR=s.palmR.tolist(),top=float(s.top))
def J0(v,b):return v[rig['joints'][rig['bones'][b]['head']]].mean(0)
STEEL=(.50,.50,.52);BLACK=(.13,.125,.13);GOLD=(.66,.43,.16);LEATH=(.16,.10,.07)
def torsoMask(c,lo,hi,arms=.5):y=c.v[:,1];return (c.bone('armL','armR','foreL','foreR')<arms)&(c.bone('head')<.55)&(y>lo)&(y<hi)
def bits(c,neck=.15,hand=True,arm=0):
    k=(c.bone('head')>neck)
    if hand:k|=np.isin(np.arange(len(V)),np.concatenate([RAW[b][0] for b in RAW if b.startswith(('wrist','metacarpal','finger'))]))
    if arm:k|=(c.bone('foreL','foreR')>.02)|((c.bone('armL','armR')>.05))
    return k
def boots(c,mat,col):
    y=c.P['shinL'][1];c.shell((c.bone('shinL','shinR')>.6)&(c.v[:,1]<y-.03),.012,5,mat,col,src=body)
def browUV():
    out=[]
    for a in'lr':
        i=np.unique(F[G==f'helper-{a}-eye']);c=V[i].mean(0);sg=1 if a=='l' else -1;f=F[body];ft=FT[body];vi=f.ravel();ti=ft.ravel();P=V[vi];m=(P[:,2]>c[2]-.05)&(np.abs(P[:,1]-c[1]-.22)<.35)&(np.abs(P[:,0]-c[0])<.4);from scipy.interpolate import griddata
        t=np.linspace(0,1,24);tx=c[0]+sg*(-.20+.46*t);ty=c[1]+.185+.085*np.sin(t*2.5)-.05*t;out.append(np.c_[griddata(P[m][:,:2],VT[ti[m]],np.c_[tx,ty],method='linear')])
    return np.array(out)
np.save(ROOT+'tools/brow.npy',browUV())
K={}
def fallen():
    c=Ch('male','young','max','average',scale=1.08,extra=[('chin/chin-prominent-incr',.5),('cheek/l-cheek-bones-incr',.7),('cheek/r-cheek-bones-incr',.7)]);H=c.P;y=c.v[:,1]
    c.skin(bits(c,.05,arm=1),(.72,.66,.64));c.eyes((.9,.28,.05),2.2)
    hy=H['hip'][1];c.shell(torsoMask(c,hy-.06,H['head'][1]-.015,.62),.017,9,'metal',BLACK);c.shell((c.bone('legL','legR','shinL','shinR','hip')>.5)&(y<hy+.08),.006,3,'leather',(.10,.085,.08),crumple=.003)
    for a in'LR':
        c.pauldron(a,'metal',BLACK,.118,(.30,.20,.13),4);E_,Wr=H['fore'+a],c.H('wrist.'+a);d=Wr-E_;c.tube([E_+d*x for x in np.linspace(.12,1.0,9)],np.linspace(.066,.041,9),'metal',BLACK,'fore'+a,22);S_=H['shin'+a];Ft=c.H('foot.'+a);d=Ft-S_;c.tube([S_+d*x+np.array([0,0,.004]) for x in np.linspace(-.02,.93,10)],np.array([.085,.082,.08,.079,.076,.071,.065,.059,.055,.056])+.004,'metal',BLACK,'shin'+a,24)
        q=S_+np.array([0,.02,.055]);c.lathe([[.001,.03],[.035,.024],[.056,.006],[.064,-.016]],q,'metal',BLACK,'shin'+a,18,rot=rotm(np.array([1.,0,0]),1.45))
        s_=1 if a=='L' else -1;hd=c.H('head');tp=c.top;c.tube([np.array([s_*(.055+.075*np.sin(t*2.3)),tp-.035+.19*t**1.1,.035-.20*t+.17*t*t]) for t in np.linspace(0,1,18)],.027*(1-np.linspace(0,1,18))**.75+.002+.0015*np.sin(np.linspace(0,60,18)),'horn',(.16,.13,.115),'head',14,14)
    boots(c,'metal',BLACK);c.skirt(hy+.05,hy-.34,.05,16,.02,'leather',(.040,.026,.020),rows=16,rag=.02,off=.024,sway=.004);c.skirt(hy+.02,.2,.10,13,.05,'cloth',(.030,.020,.019),off=.018,rag=.22,arc=(np.pi*.55,np.pi*1.45),seg=80,sway=.03);c.skirt(hy+.02,.3,.03,5,.02,'cloth',(.075,.012,.010),off=.032,rag=.12,arc=(-.33,.33),seg=22,sway=.02)
    c.lathe([[.165,.04],[.172,.035],[.172,-.03],[.165,-.035]],np.array([0,hy+.055,H['hip'][2]+.004]),'leather',(.10,.06,.045),'hip',40,.82);c.lathe([[.001,0],[.03,.001],[.04,-.007]],np.array([0,hy+.05,H['hip'][2]+.155]),'metal',(.4,.27,.16),'hip',20,rot=rotm(np.array([1.,0,0]),1.57));c.proxy('hair_long01','hair',(.022,.018,.017));return c
def strigoi():
    c=Ch('female','young','average','min',(12,34,30),(10,30,26),scale=1.05,extra=[('cheek/l-cheek-bones-incr',.8),('cheek/r-cheek-bones-incr',.8),('chin/chin-triangle',.4)]);H=c.P;hy=H['hip'][1];ny=H['head'][1];y=c.v[:,1];z=c.v[:,2]
    c.skin(bits(c,-1)&((y>ny-.17)|(c.bone('foreL','foreR')>.5)),(.93,.88,.88));c.eyes((.75,.03,.02),1.6)
    cut=ny-.115-.05*smooth(.10,.0,abs(c.v[:,0]))*(z>c.P['torso'][2]);VEL=(.105,.007,.012);NB=(.016,.012,.014)
    c.shell((c.bone('armL','armR','foreL','foreR')<.7)&(c.bone('head')<.3)&(y>hy-.05)&(y<cut),.006,2,'cloth',VEL,src=body)
    c.skirt(hy+.13,.015,.27,15,.085,'cloth',VEL,seg=150,rows=44,off=.006,sway=.022,seed=2,legs=.6);c.skirt(hy+.12,.02,.34,12,.08,'cloth',NB,seg=110,rows=40,off=.014,sway=.03,arc=(np.pi*.42,np.pi*1.58),seed=8,legs=.45)
    for a in'LR':c.sleeve(a,.058,.10,'cloth',VEL,0.,.014,np.array([0,0,-.17]) ,.0,26)
    cc=H['head']+np.array([0,-.075,-.012]);n=56;arc=(np.pi*.33,np.pi*1.67)
    for o,col in((0,NB),(-.006,VEL)):c.lathe([[.105+o,-.02],[.095+o,.03],[.115+o,.09],[.155+o,.15],[.205+o,.20]],cc,'cloth',col,'torso',n,1.,arc,(9,.012))
    c.lathe([[.10,.0],[.19,-.06],[.235,-.2],[.26,-.45],[.30,-.8],[.36,-1.22]],cc+np.array([0,-.005,-.03]),'cloth',NB,'torso',90,.95,(np.pi*.52,np.pi*1.48),(17,.055),sway=.05,w=lambda p:capeW(c,p))
    c.proxy('hair_long01','hair',(.020,.012,.011));t=c.top;hd=np.array([0,t-.052,c.H('head')[2]+.0])
    c.lathe([[.088,-.008],[.092,-.008],[.095,.012],[.091,.012]],hd+[0,0,.012],'metal',GOLD,'head',40,1.14)
    for i in range(11):
        a=(i-5)*.36;c.spike(hd+np.array([np.sin(a)*.092,.01,np.cos(a)*.105+.012]),[np.sin(a)*.22,1,np.cos(a)*.22],.085-abs(i-5)*.009,.006,'metal',GOLD,'head',seg=7)
        if i%2:c.spike(hd+np.array([np.sin(a)*.0945,.0,np.cos(a)*.108+.012]),[np.sin(a),0,np.cos(a)],.008,.008,'plain',(.3,.0,.01),'head',glow=.3,seg=8)
    c.spike(np.array([0,cut[0]*0+ny-.10,c.v[(abs(c.v[:,0])<.02)&(abs(y-(ny-.1))<.02)&(c.bone('foreL','foreR')<.1),2].max()+.002]),[0,0,1],.012,.014,'plain',(.35,0,.012),'torso',glow=.4,seg=12)
    for a in'LR':
        for i,(p,d) in enumerate(c.__dict__['tips'+a]):c.spike(p-d*.012,d,.05 if i else .035,.0062,'horn',(.10,.05,.045),'fore'+a,seg=7)
    boots(c,'leather',NB);return c
def capeW(c,p,lo=.5):
    w=np.zeros((len(p),11));t=smooth(c.P['torso'][1]+.1,c.P['hip'][1]-.2,p[:,1]);w[:,1]=1-t;w[:,0]=t;l=smooth(c.P['hip'][1],.1,p[:,1])*lo;sd=smooth(-.2,.2,p[:,0]);w[:,0]-=l*np.minimum(1,t)
    w[:,7]=l*t*sd;w[:,8]=l*t*(1-sd);return np.clip(w,0,1)/np.clip(w,0,1).sum(1,keepdims=True)
def robed(c,col,mat='cloth',flare=.09,folds=13,amp=.05,sl=(.066,.12),bell=-.10,hem=None,sway=.012):
    H=c.P;hy=H['hip'][1];c.shell(torsoMask(c,hy+.0,H['head'][1]-.02,.75),.02,6,mat,col,crumple=.007);c.skirt(hy+.12,.03,flare,folds,amp,mat,col,off=.02,sway=sway,hem=hem)
    for a in'LR':c.sleeve(a,sl[0],sl[1],mat,col,0,.014,np.array([0,0,bell]))
    boots(c,'leather',LEATH)
def mitre(c,col):
    t=c.top;o=np.array([0,t-.065,c.H('head')[2]+.012]);c.lathe([[.094,-.016],[.099,-.014],[.101,.03],[.097,.032]],o,'gold',GOLD,'head',44,1.16)
    for sg in(1,-1):
        X,Y=np.meshgrid(np.linspace(-1,1,17),np.linspace(0,1,15));wd=.103*(1+.12*np.sin(Y*2.4))*np.where(Y<.45,1,np.sqrt(np.clip(1-((Y-.45)/.55)**1.7,0,1)));x=X*wd;h=Y*.30;zz=sg*(.113*np.sqrt(np.clip(1-(x/.108)**2,0,1))*(1-Y*.72)+.012);p=np.stack([x,h+.02,zz],-1).reshape(-1,3)+o;n=17;f=[[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j] for i in range(14) for j in range(16)]
        if sg<0:f=[q[::-1] for q in f]
        ed=((np.abs(X)>.86)|(np.abs(X)<.11)|(np.abs(Y-.42)<.05)).ravel();cc=np.where(ed[:,None],GOLD,np.array(col));w=np.zeros((len(p),11));w[:,2]=1;c.add(p,f,w,'gold' if False else 'cloth',np.c_[p[:,0]*8,p[:,1]*8],cc)
def panel(c,x,wd,y1,y0,zf,mat,col,edge=None,nx=7,ny=30,sway=.012): # hanging strip in front
    b=c.v[c.bodyv];ys=np.linspace(y1,y0,ny);xs=np.linspace(x-wd/2,x+wd/2,nx);Z=[];m=-9
    for yy in ys:
        q=b[(abs(b[:,1]-yy)<.03)&(abs(b[:,0]-x)<wd*.8+.03)];m=max(m,q[:,2].max() if len(q) else m);Z.append(m)
    Z=np.array(Z)+zf+np.linspace(0,.07,ny);p=np.array([[a,yy,z+.004*np.sin(a*60+i*.4)] for i,(yy,z) in enumerate(zip(ys,Z)) for a in xs]);f=[[i*nx+j,(i+1)*nx+j,(i+1)*nx+j+1,i*nx+j+1] for i in range(ny-1) for j in range(nx-1)]
    t=smooth(c.P['hip'][1],.1,p[:,1]);w=np.zeros((len(p),11));u=smooth(c.P['hip'][1]-.02,c.P['torso'][1]+.1,p[:,1]);w[:,1]=u;sd=.5+.5*np.sign(x) if x else .5;w[:,7]=.75*t*sd;w[:,8]=.75*t*(1-sd);w[:,0]=1-u-.75*t
    cc=np.tile(np.asarray(col,float),(len(p),1))
    if edge is not None:cc[np.tile(np.isin(np.arange(nx),[0,nx-1]),ny)]=edge;cc[-2*nx:]=edge
    c.add(p,f,np.clip(w,0,1),mat,np.c_[p[:,0]*8,p[:,1]*8],cc,0,t*sway)
def apostate():
    c=Ch('male','old','min','min',scale=1.06);H=c.P;ny=H['head'][1];hy=H['hip'][1];CO=(.075,.010,.016);AL=(.042,.045,.040);c.skin(bits(c,-1)&((c.v[:,1]>ny-.1)|(c.bone('foreL','foreR')>.6)),(.62,.64,.57));c.eyes((.25,.9,.45),2.4)
    robed(c,AL,flare=.10,amp=.055,bell=-.13);panel(c,.075,.085,ny-.10,.25,.055,'gold',(.34,.24,.10),(.46,.32,.12));panel(c,-.075,.085,ny-.10,.25,.055,'gold',(.34,.24,.10),(.46,.32,.12))
    cope(c,CO,'cloth',.36);mitre(c,(.085,.012,.018));return c
def cope(c,col,mat,wd,arc=(np.pi*.14,np.pi*1.86),L=1.24,edge=(.36,.25,.10)):
    ny=c.P['head'][1];o=np.array([0,ny-.055,c.P['torso'][2]-.005]);prof=[[.095,.012],[.13,-.02],[.21,-.065],[.262,-.13],[.285,-.22],[.30,-.36],[.32,-.55],[.34,-.8],[wd,-L]]
    c.lathe(prof,o,mat,col,'torso',130,.88,arc,(15,.05),sway=.03,w=lambda p:capeW(c,p,.35))
    q=c.parts[-1];n=130;cc=q['c'].copy();j=np.tile(np.arange(n),len(prof));m=(j<7)|(j>n-8);cc[m]=np.array(edge)*(cc[m].max(1,keepdims=True)/max(col));q['c']=cc
def zealot():
    c=Ch('male','young','average','average',extra=[('nose/nose-scale-depth-incr',.4)]);H=c.P;ny=H['head'][1];BR=(.115,.082,.055);c.skin(bits(c,-1)&((c.v[:,1]>ny-.05)|(c.bone('foreL','foreR')>.6)),(.80,.72,.66));c.eyes((.22,.16,.1));robed(c,BR,flare=.07,amp=.045);hood(c,(.088,.062,.042))
    hy=H['hip'][1];c.lathe([[.150,.012],[.158,.0],[.150,-.012]],np.array([0,hy+.1,H['hip'][2]+.006]),'cloth',(.26,.21,.14),'hip',36,.86);p=np.array([.05,hy+.1,H['hip'][2]+.15]);c.tube([p+np.array([.01*np.sin(t*5),-.42*t,.03*t]) for t in np.linspace(0,1,12)],.009,'cloth',(.26,.21,.14),'hip',7,sway=np.linspace(0,.02,12));return c
def hood(c,col):
    h=c.H('head');t=c.top;ctr=np.array([0,(t+h[1])/2+.035,h[2]+.02]);rx=rotm(np.array([1.,0,0]),-np.pi/2+.0)
    prof=[[.108,.108],[.118,.10],[.122,.07],[.126,.02],[.128,-.03],[.120,-.075],[.098,-.115],[.06,-.145],[.012,-.165]];seg=40;th=np.linspace(0,2*np.pi,seg);P=[]
    for i,(r,d) in enumerate(prof):
        for a in th:
            e=1.22 if np.sin(a)<0 else 1.1;wr=.004*np.sin(a*7+i*1.3)+.003*np.sin(a*13+i*.7);P.append([np.cos(a)*(r+wr)*.93,np.sin(a)*(r+wr)*e+ (d-.108)*.30,d])
    p=np.array(P)+ctr;f=[[i*seg+j,(i+1)*seg+j,(i+1)*seg+j+1,i*seg+j+1] for i in range(len(prof)-1) for j in range(seg-1)];w=np.zeros((len(p),11));k=smooth(h[1]+.05,h[1]-.08,p[:,1]);w[:,2]=1-k*.6;w[:,1]=k*.6;n=vn(p,np.array(f))
    if ((p-ctr)*n).sum()<0:f=[q[::-1] for q in f];n=-n
    ao=np.repeat(np.linspace(.7,1,len(prof)),seg);c.add(p,f,w,'cloth',np.c_[np.tile(th,len(prof))*.8,p[:,2]*7],np.outer(ao,col),0,0,n)
    ny=c.P['head'][1];c.lathe([[.088,.065],[.108,.03],[.125,-.005],[.17,-.045],[.215,-.09],[.238,-.15]],np.array([0,ny-.02,c.P['torso'][2]+.0]),'cloth',col,'torso',56,.86,fold=(9,.028))
def templar():
    c=Ch('male','young','max','average',scale=1.06);H=c.P;hy=H['hip'][1];ny=H['head'][1];y=c.v[:,1];WH=(.40,.37,.31);RD=(.17,.014,.014)
    c.shell((c.bone('head')<.9)&(c.bone('hip','torso','armL','armR','foreL','foreR','legL','legR')>.45)&(y>hy-.45)&(y<ny+.05),.012,4,'mail',(.50,.50,.52));c.shell(torsoMask(c,hy,ny-.02,.45),.027,7,'cloth',WH,crumple=.005)
    c.skirt(hy+.12,.28,.08,11,.045,'cloth',WH,off=.028,sway=.014);c.lathe([[.166,.02],[.172,.018],[.172,-.018],[.166,-.02]],np.array([0,hy+.1,H['hip'][2]+.004]),'leather',LEATH,'hip',40,.86)
    z=c.v[(abs(c.v[:,0])<.05)&(y>hy+.2)&(y<ny-.1)&(c.bone('foreL','foreR')<.1),2].max()
    for w_,h_,yy in((.05,.34,0),(.22,.05,.05)):
        n=9;X,Y=np.meshgrid(np.linspace(-w_/2,w_/2,n),np.linspace(-h_/2,h_/2,n));zz=z+.043-(X**2)*1.6-(np.clip(-Y-yy,0,1))*.12-np.clip(Y+yy-.05,0,1)*.32;p=np.stack([X,Y+(hy+ny)/2+.08+yy,zz],-1).reshape(-1,3);f=[[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j] for i in range(n-1) for j in range(n-1)];w=np.zeros((81,11));w[:,1]=1;c.add(p,f,w,'cloth',p[:,:2]*8,RD)
    t=c.top;o=np.array([0,t-.15,c.H('head')[2]+.018]);c.lathe([[.112,-.125],[.120,-.12],[.122,-.05],[.121,.03],[.116,.10],[.106,.145],[.085,.163],[.001,.17]],o,'metal',(.42,.42,.44),'head',44,1.13)
    def strip(w_,h_,yy,mat,col,off):
        th=np.linspace(-w_,w_,15);p=np.array([[np.sin(a)*(.122+off),yy+k*h_,np.cos(a)*(.122+off)*1.13] for k in(-.5,.5) for a in th])+o;f=[[j,j+1,15+j+1,15+j] for j in range(14)];w=np.zeros((30,11));w[:,2]=1;c.add(p,f,w,mat,p[:,:2]*8,col)
    strip(.75,.012,.045,'plain',(.004,.004,.004),.0025);strip(.055,.27,-.0,'metal',(.55,.42,.2),.002);strip(.9,.024,.062,'metal',(.55,.42,.2),.0018)
    for i in range(10):
        a=(i%5-2)*.13+.0;c.spike(o+np.array([np.sin(a)*.123,-.03-(i//5)*.03,np.cos(a)*.139]),[np.sin(a),0,np.cos(a)],.002,.005,'plain',(.004,.004,.004),'head',seg=6,n=3)
    for a in'LR':
        c.pauldron(a,'metal',(.42,.42,.44),.108,None,3);E_,Wr=H['fore'+a],c.H('wrist.'+a);d=Wr-E_;c.tube([E_+d*x for x in np.linspace(.2,1.05,9)],np.linspace(.064,.045,9),'metal',(.42,.42,.44),'fore'+a,20);S_=H['shin'+a];d=c.H('foot.'+a)-S_;c.tube([S_+d*x for x in np.linspace(-.04,.95,10)],np.array([.085,.082,.08,.079,.076,.071,.065,.059,.055,.056]),'metal',(.42,.42,.44),'shin'+a,22)
    hands=np.isin(np.arange(len(V)),np.concatenate([RAW[b][0] for b in RAW if b.startswith(('wrist','metacarpal','finger'))]));c.shell(hands,.004,1,'leather',(.14,.09,.06),src=body);boots(c,'metal',(.36,.36,.38));return c
def priest():
    c=Ch('male','old','average','average');H=c.P;ny=H['head'][1];c.skin(bits(c,-1)&((c.v[:,1]>ny-.08)|(c.bone('foreL','foreR')>.6)),(.86,.78,.74));c.eyes((.2,.26,.3));robed(c,(.38,.35,.29),flare=.08,amp=.05,bell=-.09)
    o=np.array([0,ny-.05,c.P['torso'][2]]);c.lathe([[.092,.015],[.13,-.02],[.21,-.06],[.268,-.13],[.29,-.24],[.30,-.42],[.30,-.62],[.27,-.78]],o,'gold',(.33,.21,.08),'torso',100,.82,fold=(8,.035),sway=.008,w=lambda p:capeW(c,p,.1));panel(c,0,.10,ny-.11,ny-.80,.115,'cloth',(.13,.012,.018),(.45,.32,.13));t=c.top;c.lathe([[.001,.028],[.05,.018],[.082,-.012],[.094,-.045]],np.array([0,t-.005,c.H('head')[2]+.0]),'cloth',(.13,.012,.018),'head',30,1.12);return c
def angel(big=False):
    c=Ch('male','young','average','average',scale=1.05 if not big else 1.02,extra=[('cheek/l-cheek-bones-incr',.4),('cheek/r-cheek-bones-incr',.4)]);H=c.P;hy=H['hip'][1];ny=H['head'][1];WH=(.42,.395,.34)
    c.skin(bits(c,.02,arm=1),(1.0,.95,.90));c.eyes((.95,.8,.45),2. if big else 1.);c.shell(torsoMask(c,hy+.02,ny-.03,.5),.014,6,'metal',GOLD);c.skirt(hy+.10,.0 if big else .08,.09,13,.065,'cloth',WH,off=.012,rag=.05,sway=.035,rows=40,seg=130);c.skirt(hy+.1,hy-.2,.045,18,.012,'metal',GOLD,off=.02,rows=12,sway=0)
    for a in'LR':
        c.pauldron(a,'metal',GOLD,.10,None,2);E_,Wr=H['fore'+a],c.H('wrist.'+a);d=Wr-E_;c.tube([E_+d*x for x in np.linspace(.3,1.0,8)],np.linspace(.058,.041,8),'metal',GOLD,'fore'+a,20)
    c.proxy('hair_short04' if not big else 'hair_long01','hair2' if not big else 'hair',(.30,.20,.10) if not big else (.42,.29,.14))
    f=c.v[:,1]>0;c.skin((c.bone('shinL','shinR')>.6)&(c.v[:,1]<.25),(1.,.95,.9))
    if big:c.lathe([[.093,-.01],[.098,-.01],[.1,.014],[.094,.014]],np.array([0,c.top-.06,c.H('head')[2]+.014]),'metal',GOLD,'head',40,1.14)
    return c
def thrall():
    c=Ch('male','old','min','min',(40,45,30),(30,40,30),scale=1.02);y=c.v[:,1];hy=c.P['hip'][1]
    mot=lambda p:np.clip(np.outer(.42+.22*noise2(p[:,0]*14+p[:,2]*9,p[:,1]*13),[.80,.78,.58]),.03,1)
    c.skin(np.ones(len(V),bool)&((y>hy+.02)|(y<hy-.22)|(c.bone('foreL','foreR')>.3)),mot);c.eyes((.3,.95,.5),2.2);c.skirt(hy+.06,hy-.42,.05,11,.035,'cloth',(.10,.085,.065),off=.012,rag=.20,rows=20,seg=80,sway=.02);c.shell(torsoMask(c,hy+.02,c.P['head'][1]-.10,.35)&(c.v[:,0]*1.2+y-hy<.42),.010,2,'cloth',(.09,.08,.065),crumple=.008);return c
for n,fn in dict(fallen=fallen,strigoi=strigoi,apostate=apostate,zealot=zealot,templar=templar,priest=priest,angel=angel,seraph=lambda:angel(True),thrall=thrall).items():
    if len(sys.argv)>1 and n not in sys.argv[1:]:continue
    c=fn();K[n]=c;print(n,round(c.top,2),{p['m'] for p in c.parts},sum(len(p['f']) for p in c.parts),'tris')
import fast_simplification as fs
def thin(p,red): # fewer triangles, keeping every attribute of a real source vertex
    a=p['p'].astype(np.float32);q,f,col=fs.simplify(a,p['f'].astype(np.int32),red,return_collapses=True,agg=4);_,_,mp=fs.replay_simplification(a,p['f'].astype(np.int32),col);d=np.linalg.norm(a-q[np.clip(mp,0,len(q)-1)],axis=1);d[mp<0]=9;src=np.full(len(q),-1);o=np.argsort(-d);src[mp[o]]=o;ok=src>=0
    r=dict(p,p=q.astype(float),f=f);r['f']=f[ok[f].all(1)]
    for k in('n','uv','w','c','g','s'):r[k]=p[k][np.maximum(src,0)]
    return r
for n,c in K.items():
    if n in('fallen','strigoi','apostate'):red=dict(skin=.25,leather=.5,metal=.3)
    elif n=='seraph':red=dict(skin=.4,cloth=.3)
    else:red=dict(skin=.68,cloth=.55,leather=.72,metal=.6,mail=.5,gold=.5,hair2=.0)
    c.parts=[thin(p,red[p['m']]) if len(p['f'])>1400 and red.get(p['m'],0)>0 else p for p in c.parts];print(n,sum(len(p['f']) for p in c.parts),end='; ')
# pack: valid GLB container, layout described in JSON
bin_=bytearray();kinds={}
def put(a):
    while len(bin_)%4:bin_.append(0)
    o=len(bin_);bin_.extend(a.tobytes());return o
for n,c in K.items():
    mats=sorted({p['m'] for p in c.parts});meta=c.out();meta['meshes']=[]
    for m in mats:
        ps=[p for p in c.parts if p['m']==m];cat=lambda k:np.concatenate([p[k] for p in ps]);off=np.r_[0,np.cumsum([len(p['p']) for p in ps])];P=cat('p');f=np.concatenate([p['f']+o for p,o in zip(ps,off)]);w=cat('w');ix=np.argsort(-w,axis=1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=np.maximum(ww.sum(1,keepdims=True),1e-9);wq=np.round(ww*255).astype(int);wq[:,0]+=255-wq.sum(1)
        uv=cat('uv');lo=uv.min(0);sp=np.maximum(uv.max(0)-lo,1e-6);pl=P.min(0);ps_=np.maximum(P.max(0)-pl,1e-6);n8=np.c_[np.round(cat('n')*127),np.zeros(len(P))].astype(np.int8);col=np.clip(np.c_[cat('c')/1.2,cat('g')/4],0,1)
        meta['meshes'].append(dict(mat=m,n=len(P),i=int(f.size),big=len(P)>65535,pmin=pl.tolist(),psz=ps_.tolist(),uvmin=lo.tolist(),uvsz=sp.tolist(),pos=put(np.c_[np.round((P-pl)/ps_*65535),np.zeros(len(P))].astype('<u2')),nor=put(n8),uv=put(np.round((uv-lo)/sp*65535).astype('<u2')),col=put(np.round(col*255).astype(np.uint8)),sway=put(np.clip(cat('s')*2000,0,255).astype(np.uint8)),si=put(ix.astype(np.uint8)),sw=put(wq.astype(np.uint8)),idx=put(f.ravel().astype('<u4' if len(P)>65535 else '<u2'))))
    kinds[n]=meta
js=json.dumps({'asset':{'version':'2.0','generator':'nonserviam'},'buffers':[{'byteLength':len(bin_)+(-len(bin_))%4}],'extras':{'bones':B,'kinds':kinds}},separators=(',',':')).encode();js+=b' '*((-len(js))%4);bin_+=b'\0'*((-len(bin_))%4)
d=struct.pack('<III',0x46546C67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin_),0x004E4942)+bin_
json.dump({'about':'GLB container, base64. Built from MakeHuman CC0 data; layout is read in rig.js.','glb':base64.b64encode(d).decode()},open(ROOT+'models.json','w'));print(len(d)/1e6,'MB')
