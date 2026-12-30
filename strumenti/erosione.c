#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 1024
#define EXT 2400.0
static float H[N*N],H0[N*N],FL[N*N],DP[N*N],M[N*N],tmp[N*N];
static double cell=2*EXT/(N-1);
static double cl(double v,double a,double b){return v<a?a:v>b?b:v;}
static double ss(double a,double b,double x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static unsigned hs(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*2147483647u*7u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static double rnd01(int x,int y,int s){return (hs(x,y,s)&0xffffff)/16777215.0;}
/* rumore a gradiente */
static double gn(double x,double y,int s){int i=floor(x),j=floor(y);double f=x-i,g=y-j,r=0;for(int b=0;b<2;b++)for(int a=0;a<2;a++){double t=rnd01(i+a,j+b,s)*6.28318,dx=f-a,dy=g-b,u=a?f*f*f*(f*(f*6-15)+10):1-f*f*f*(f*(f*6-15)+10),v=b?g*g*g*(g*(g*6-15)+10):1-g*g*g*(g*(g*6-15)+10);r+=(cos(t)*dx+sin(t)*dy)*u*v;}return r*1.5;}
static double fbm(double x,double y,int o,int s){double a=.5,r=0;for(int i=0;i<o;i++){r+=a*gn(x,y,s+i);double X=1.6*x+1.2*y;y=-1.2*x+1.6*y;x=X;a*=.5;}return r;}
/* creste: 1-|n|, ogni ottava pesata dalla precedente */
static double ridged(double x,double y,int o,int s){double a=.5,r=0,w=1;for(int i=0;i<o;i++){double n=1-fabs(gn(x,y,s+i))*1.25;n=cl(n,0,1);n*=n;n*=w;w=cl(n*1.9,0,1);r+=a*n;double X=1.6*x+1.2*y;y=-1.2*x+1.6*y;x=X;a*=.5;}return r;}
static float at(float*A,double x,double y){int i=cl(x,0,N-2),j=cl(y,0,N-2);double f=x-i,g=y-j;return (A[j*N+i]*(1-f)+A[j*N+i+1]*f)*(1-g)+(A[(j+1)*N+i]*(1-f)+A[(j+1)*N+i+1]*f)*g;}
/* canaloni che scendono lungo la pendenza */
static void gully(double wl,double amp,int s){memcpy(tmp,H,sizeof H);for(int j=2;j<N-2;j++)for(int i=2;i<N-2;i++){double gx=(tmp[j*N+i+2]-tmp[j*N+i-2])/(4*cell),gy=(tmp[(j+2)*N+i]-tmp[(j-2)*N+i])/(4*cell),sl=sqrt(gx*gx+gy*gy);if(sl<.08)continue;double px=-gy/sl,py=gx/sl,X=i*cell/wl,Y=j*cell/wl;int ci=floor(X),cj=floor(Y);double c=0,q=0,w=0;for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){double ox=ci+a+rnd01(ci+a,cj+b,s),oy=cj+b+rnd01(ci+a,cj+b,s+9),dx=X-ox,dy=Y-oy,k=exp(-2.2*(dx*dx+dy*dy)),ph=6.28318*(dx*px+dy*py)*1.0;c+=k*cos(ph);q+=k*sin(ph);w+=k;}c/=sqrt(c*c+q*q)+.15*w+1e-6;double f=cl((sl-.08)*1.6,0,1);H[j*N+i]=tmp[j*N+i]+amp*f*(c-.35)*M[j*N+i];}}
static void talus(double mx,int it){double L=mx*cell;for(int k=0;k<it;k++){for(int j=1;j<N-1;j++)for(int i=1;i<N-1;i++){int c=j*N+i;static const int D[8]={1,-1,N,-N,N+1,N-1,-N+1,-N-1};int b=-1;double bd=0;for(int d=0;d<8;d++){double l=d<4?L:L*1.4142,e=H[c]-H[c+D[d]]-l;if(e>bd){bd=e;b=c+D[d];}}if(b>=0&&M[c]>.02&&M[b]>.02){H[c]-=bd*.35;H[b]+=bd*.35;DP[b]+=bd*.05;}}}}
int main(int ac,char**av){if(ac<2||atoi(av[1])<=0){fprintf(stderr,"Uso: %s <gocce>   per esempio 2000000\n",av[0]);return 1;}int drops=atoi(av[1]);double ax=-.838,az=-.5456;
for(int j=0;j<N;j++)for(int i=0;i<N;i++){double x=-EXT+i*cell,z=-EXT+j*cell,r=hypot(x,z);
 double wx=x+150*fbm(x/620,z/620,4,11)*2,wz=z+150*fbm(x/620+40,z/620+17,4,23)*2;wx+=34*fbm(wx/130,wz/130,3,31)*2;wz+=34*fbm(wx/130+9,wz/130+4,3,37)*2;
 double rg=.62*ridged(wx/1050+3.3,wz/1050+1.7,8,41)+.42*ridged(wx/520+8.1,wz/520+4.4,7,47),big=.5+.5*fbm(x/1500+2,z/1500+5,2,51)*2.2;
 double t=(x+122)*ax+(z+70)*az,s=-(x+122)*az+(z+70)*ax+60*sin(t/420.)*ss(150,700,t)+40*fbm(x/300,z/300,3,61);
 double m=ss(228,640,r),env=m*(.42+.58*ss(420,1250,r));
 double h=(26*ss(228,420,r)+640*pow(rg,1.15)*(.45+.8*cl(big,0,1)))*env;
 h*=1-.25*ss(1900,2400,r);
 double wf=58+cl(t,0,1500)*.17,fj=t>-20?1-ss(wf,wf*2.1+30,fabs(s)):0;fj*=ss(196,236,r)*ss(-20,30,t);
 double fl=-6-24*ss(200,600,r);h=h+(fl-h)*fj;
 /* sponda dolce fra campo e acqua */
 M[j*N+i]=ss(236,300,r);{double e=fmin(fmin(i,N-1-i),fmin(j,N-1-j));M[j*N+i]*=ss(3,40,e);}H[j*N+i]=h;H0[j*N+i]=h;}
gully(150,17,71);gully(74,9.5,73);gully(36,4.6,79);
talus(1.45,40);
/* erosione idraulica a gocce */
{int R=3;static int bi[64][2];static double bw[64];int nb=0;double sw=0;for(int b=-R;b<=R;b++)for(int a=-R;a<=R;a++){double d=sqrt(a*a+b*b);if(d<R){bi[nb][0]=a;bi[nb][1]=b;bw[nb]=R-d;sw+=R-d;nb++;}}for(int k=0;k<nb;k++)bw[k]/=sw;
 srand48(7);long er=0;double inertia=.12,capK=2.2,minC=.01,dep=.09,ero=.07,evap=.012,grav=4;
 for(int k=0;k<drops;k++){double x=drand48()*(N-3)+1,y=drand48()*(N-3)+1,dx=0,dy=0,v=1,w=1,sd=0;
  for(int l=0;l<72;l++){int i=x,j=y;double f=x-i,g=y-j;int c=j*N+i;double a=H[c]/cell,b=H[c+1]/cell,d=H[c+N]/cell,e=H[c+N+1]/cell,gx=(b-a)*(1-g)+(e-d)*g,gy=(d-a)*(1-f)+(e-b)*f,h=a*(1-f)*(1-g)+b*f*(1-g)+d*(1-f)*g+e*f*g;
   dx=dx*inertia-gx*(1-inertia);dy=dy*inertia-gy*(1-inertia);double L=hypot(dx,dy);if(L<1e-7)break;dx/=L;dy/=L;double nx=x+dx,ny=y+dy;if(nx<1||ny<1||nx>N-3||ny>N-3)break;
   double nh=at(H,nx,ny)/cell,dh=nh-h;FL[c]+=w;double C=fmax(-dh,minC)*v*w*capK;
   if(H[c]<-14)break; /* in acqua profonda la goccia si ferma */
   if(sd>C||dh>0){double q=dh>0?fmin(dh,sd):(sd-C)*dep;sd-=q;q*=cell*M[c];H[c]+=q*(1-f)*(1-g);H[c+1]+=q*f*(1-g);H[c+N]+=q*(1-f)*g;H[c+N+1]+=q*f*g;DP[c]+=q;}
   else{double q=fmin((C-sd)*ero,-dh);for(int n=0;n<nb;n++){int p=(j+bi[n][1]),o=(i+bi[n][0]);if(p<1||o<1||p>=N-1||o>=N-1)continue;H[p*N+o]-=q*bw[n]*cell*M[p*N+o];}sd+=q;er++;}
   v=sqrt(fmax(0,v*v-dh*grav));w*=1-evap;x=nx;y=ny;}}
 fprintf(stderr,"gocce %d, passi erosivi %ld\n",drops,er);}
talus(1.3,60);
double mn=1e9,mx=-1e9;for(int i=0;i<N*N;i++){H[i]=H0[i]*(1-M[i])+H[i]*M[i];if(H[i]<mn)mn=H[i];if(H[i]>mx)mx=H[i];}
int st=0;for(int j=1;j<N-1;j++)for(int i=1;i<N-1;i++){double g=hypot(H[j*N+i+1]-H[j*N+i-1],H[(j+1)*N+i]-H[(j-1)*N+i])/(2*cell);if(g>1.4)st++;}
fprintf(stderr,"min %.1f max %.1f, celle oltre 54 gradi %.3f%%\n",mn,mx,100.*st/N/N);
FILE*f=fopen("h.raw","wb");fwrite(H,4,N*N,f);fwrite(FL,4,N*N,f);fwrite(DP,4,N*N,f);fclose(f);}
