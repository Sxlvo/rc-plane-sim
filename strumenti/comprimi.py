# Uso: python3 comprimi.py [terra.js]   (legge h.raw, prodotto da erosione.c, dalla cartella corrente)
import sys,os
import numpy as np,zlib,base64
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','terra.js')
N=1024;a=np.fromfile('h.raw',np.float32).reshape(3,N,N);h,fl,dp=a
q=np.round((h+60)/.03).astype(np.int64)
p=q.copy();p[1:,1:]=q[1:,1:]-q[1:,:-1]-q[:-1,1:]+q[:-1,:-1];p[0,1:]=q[0,1:]-q[0,:-1];p[1:,0]=q[1:,0]-q[:-1,0]
z=(np.where(p>=0,2*p,-2*p-1)).astype(np.uint16);print('residuo max',z.max())
raw=np.concatenate([(z&255).astype(np.uint8).ravel(),(z>>8).astype(np.uint8).ravel()])
f=np.log1p(fl);f=f.reshape(512,2,512,2).max(axis=(1,3));f=np.clip((f-np.percentile(f,20))/(np.percentile(f,99.7)-np.percentile(f,20)),0,1);d=np.clip(dp.reshape(512,2,512,2).mean(axis=(1,3))/4,0,1)
fb=(f*15).round().astype(np.uint8)*16+(d*15).round().astype(np.uint8)
# rumore 3D ripetibile
S=64;rng=np.random.default_rng(3);g=np.stack(np.meshgrid(*[np.arange(S)/S]*3,indexing='ij'),-1)
def worley(c):
    pts=rng.random((c,c,c,3));P=g*c;i=np.floor(P).astype(int);best=np.full((S,S,S),9.)
    for a_ in(-1,0,1):
        for b in(-1,0,1):
            for d_ in(-1,0,1):
                k=i+np.array([a_,b,d_]);o=pts[k[...,0]%c,k[...,1]%c,k[...,2]%c]+k;best=np.minimum(best,((P-o)**2).sum(-1))
    return 1-np.clip(np.sqrt(best),0,1)
def perlin(c):
    v=rng.normal(size=(c,c,c,3));v/=np.linalg.norm(v,axis=-1,keepdims=True);P=g*c;i=np.floor(P).astype(int);f=P-i;u=f*f*f*(f*(f*6-15)+10);r=0
    for a_ in(0,1):
        for b in(0,1):
            for d_ in(0,1):
                o=np.array([a_,b,d_]);k=(i+o)%c;w=np.prod(np.where(o==1,u,1-u),-1);r=r+w*(v[k[...,0],k[...,1],k[...,2]]*(f-o)).sum(-1)
    return r
pf=sum(perlin(4*2**o)*.5**o for o in range(4));pf=(pf-pf.min())/(pf.max()-pf.min())
wf=worley(4)*.625+worley(8)*.25+worley(16)*.125
pw=np.clip((pf-(1-wf))/(1-(1-wf)+1e-6)*0+ (wf+(1-wf)*np.clip((pf-.25)/.6,0,1))*1.0,0,1);pw=(pw-pw.min())/(pw.max()-pw.min())
de=worley(8)*.55+worley(16)*.3+worley(24)*.15;de=(de-de.min())/(de.max()-de.min())
nz=np.stack([(pw*255).astype(np.uint8),(de*255).astype(np.uint8)],-1)
print('pw media',pw.mean(),pw.std())
B=lambda x:base64.b64encode(zlib.compress(x.tobytes(),9)).decode()
A,F,Z=B(raw),B(fb),B(nz);print(len(A)//1024,len(F)//1024,len(Z)//1024,'KB')
open(OUT,'w').write('''/* Terreno già calcolato (rumore a creste, canaloni, 2 milioni di gocce di erosione) e rumore 3D delle nuvole. File generato: non modificare. */
const A_D=0;
const Terra={N:1024,E:2400,h:null,f:null,n:null};Terra.ready=(async()=>{const un=async s=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
const[a,f,n]=await Promise.all(TD.map(un)),N=1024,M=N*N,q=new Int32Array(M),h=new Float32Array(M);for(let i=0;i<M;i++){const z=a[i]|a[M+i]<<8,p=z&1?-(z+1)/2:z/2,x=i%N,y=i>=N;q[i]=p+(x?q[i-1]:0)+(y?q[i-N]:0)-(x&&y?q[i-N-1]:0);h[i]=q[i]*.03-60}
Terra.h=h;Terra.f=f;Terra.n=n})();
'''.replace('const A_D=0;','const TD=["'+A+'","'+F+'","'+Z+'"];'))
np.save('h.npy',h)
