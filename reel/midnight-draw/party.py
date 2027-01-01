# Upbeat party music for the recorded draw, mixed with the effects from sound.py. usage: party.py draws.json dir out.wav
# Dance-pop in F at about 129 BPM. The beat grid is fitted so each spin and each winner lands on a downbeat;
# the winners get "Auld Lang Syne" (traditional) as the big hook.
import numpy as np, sys, json, wave
J=json.load(open(sys.argv[1])); d=sys.argv[2]; SR=48000; D=J['length']; N=int(SR*D); rng=np.random.default_rng(7)
(p1,s1,w1,_,_),(p2,s2,w2,_,_)=J['draws']
T=lambda s:np.arange(int(s*SR))/SR
mid=lambda m:440*2**((m-69)/12)
B={k:np.zeros((N,2)) for k in('drum','bass','keys','lead')}; S=np.zeros((N,2))
def add(x,t,g,pan=0,to='keys',rev=0):
    i=int(round(t*SR)); x=x[:max(0,N-i)]
    if i<0 or not len(x): return
    st=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.3; B[to][i:i+len(x)]+=st; S[i:i+len(x)]+=st*rev
def filt(x,lo=0,hi=1e9):
    n=len(x); f=np.fft.rfftfreq(2*n,1/SR); X=np.fft.rfft(x,2*n)
    if lo: X/=1+(lo/np.maximum(f,1))**4
    if hi<SR/2: X/=1+(f/hi)**4
    return np.fft.irfft(X,2*n)[:n]
def env(x,a=.003,r=.02): a,r=max(1,int(a*SR)),max(1,int(r*SR)); x=x.copy(); x[:a]*=np.linspace(0,1,a); x[-r:]*=np.linspace(1,0,r); return x
def saw(f,t,bright,ph=0): # band-limited, harmonics roll off above `bright`
    k=np.arange(1,int(min(13000,bright*3)/f)+1); return sum(np.sin(2*np.pi*f*n*t+ph*n)/n/(1+(f*n/bright)**3) for n in k)
memo={}
def once(f):
    def g(*a):
        if (f,a) not in memo: memo[f,a]=f(*a)
        return memo[f,a]
    return g
@once
def kick(): t=T(.32); return env(np.tanh(1.8*np.sin(2*np.pi*(47*t+3.6*(1-np.exp(-t*42))))*np.exp(-t*9.5))+.22*filt(rng.standard_normal(len(t)),2500)*np.exp(-t*260),.001,.05)
@once
def clap(): t=T(.24); e=sum(np.exp(-np.abs(t-o)*(330 if o<.03 else 26))*(t>=o-.002) for o in(.0,.011,.022,.031)); return filt(rng.standard_normal(len(t)),900,7500)*e*.55
@once
def hat(o): s=.16 if o else .045; t=T(s); return env(filt(rng.standard_normal(len(t)),7500)*np.exp(-t*(20 if o else 95)),.001,.01)
@once
def doum(): t=T(.28); return env(np.sin(2*np.pi*(92*t+1.1*(1-np.exp(-t*40))))*np.exp(-t*13),.001)           # darbuka, low
@once
def tak(h): t=T(.09); return filt(rng.standard_normal(len(t)),1700,7000)*np.exp(-t*85)*.7+np.sin(2*np.pi*(640 if h else 520)*t)*np.exp(-t*60)*.5
@once
def snare(q): t=T(.13); return filt(rng.standard_normal(len(t)),700+q*120,9000)*np.exp(-t*32)*.6+np.sin(2*np.pi*(190+q*9)*t)*np.exp(-t*38)*.6
@once
def bassn(m,s): t=T(s); f=mid(m); return env(np.tanh(1.5*(np.sin(2*np.pi*f*t)+.55*saw(f,t,520)))*np.exp(-t*3.2),.004,.03)
@once
def piano(m): t=T(.42); f=mid(m); return env(sum(np.sin(2*np.pi*f*n*(1+.0004*n*n)*t)/n**1.15*np.exp(-t*(4+2.4*n)) for n in range(1,9)),.002,.05)
@once
def pluck(m): t=T(.3); f=mid(m); return env((saw(f,t,2400)+saw(f*1.006,t,2400,1.3))*np.exp(-t*13)*.5+np.sin(2*np.pi*f*2*t)*np.exp(-t*22)*.3,.002)
@once
def sup(m,s): # wide festival lead
    t=T(s); f=mid(m); v=1+.0035*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/.25); tt=np.cumsum(v)/SR
    return env(sum(saw(f*2**(c/1200),tt,3400,i*1.7) for i,c in enumerate((-17,-9,0,8,16)))*(.72+.28*np.exp(-t*7))/3,.008,.06)
@once
def brass(m,s): t=T(s); f=mid(m); return env(sum(saw(f*r,t,1900,i) for i,r in enumerate((1,1.005)))*np.exp(-t*3.5)*.6,.012,.05)
def riser(s): t=T(s)/s; x=rng.standard_normal(len(t)); return env(sum(filt(x,c*.7,c*1.5)*np.exp(-((t*6-k)/1.2)**2) for k,c in enumerate((500,850,1400,2300,3800,6000,9000)))*(.15+t**1.6),.05,.01)
@once
def crash(): t=T(1.8); return env(filt(rng.standard_normal(len(t)),3800)*np.exp(-t*2.6),.001,.2)

CH={'F':(41,[65,69,72]),'C':(36,[64,67,72]),'Dm':(38,[65,69,74]),'Bb':(34,[65,70,74])}
KICKS=[]
def K(t,g=.62): add(kick(),t,g,0,'drum'); KICKS.append(t)
def groove(t0,b,bars,full,pg=1):
    """bars: list of (chord, beats). b: seconds per beat."""
    t=t0
    for j,(c,n) in enumerate(bars):
        root,c3=CH[c]
        for q in range(n):
            u=t+q*b; K(u)
            if q%2: add(clap(),u,.42,0,'drum',.18)
            add(hat(1),u+b/2,.17,.15,'drum')
            for h in range(4): add(hat(0),u+h*b/4,(.10,.05,.08,.06)[h],-.25,'drum')
            # maqsum on the darbuka: doum tak . tak doum . tak .
            for h,k in(((0,'d'),(.5,'t'),(1.5,'t')),((0,'d'),(1,'t'))) [q%4//2] if q%2==0 else ():
                if q*1+h<n: add(doum() if k=='d' else tak(j%2),u+h*b,.26 if k=='d' else .2,.35,'drum',.1)
            add(tak(1),u+.75*b,.10,.5,'drum',.1)
            # bouncing octave bass
            for h,o,g in((.0,0,.30),(.5,12,.34),(.75,12,.22)): add(bassn(root+o,round(b*.42,3)),u+h*b,g,0,'bass')
        for h in(0,.75,1.5,2.5,3.25):
            if h<n:
                for i,m in enumerate(c3+([c3[0]+12] if pg==1 else [])): add(piano(m-(0 if pg==1 else 12)),t+h*b,.105*pg,-.4+i*.27,'keys',.15)
                if full and pg==1 and h in(0,1.5,3.25):
                    for m in c3: add(brass(m-0,.22),t+h*b,.05,.3,'keys',.12)
        yield t,n,c3; t+=n*b
def hook(t0,b,bars,full=True,g=.15):
    pat=[(0,2,0),(.75,1,0),(1.5,2,0),(2,0,12),(2.75,2,0),(3.5,1,0)]; alt=[(0,0,12),(.5,2,0),(1,1,0),(1.75,2,0),(2.5,0,12),(3,1,12),(3.5,0,12)]
    for j,(t,n,c) in enumerate(groove(t0,b,bars,full)):
        for h,i,o in(alt if j%2 else pat):
            if h<n: add(pluck(c[i]+o),t+h*b,g,.2 if j%2 else -.2,'lead',.25); add(pluck(c[i]+o),t+(h+.75)*b,g*.28,-.5,'lead',.2)
def build(t0,t1,n,chords,kick_on=True):
    b=(t1-t0)/n
    for q in range(n):
        if kick_on: K(t0+q*b,.62)
        root,c=CH[chords[min(len(chords)-1,q*len(chords)//n)]]
        for h in range(2): add(bassn(root+12*(h%2),round(b*.42,3)),t0+(q+h/2)*b,.34,0,'bass')
        for h in range(4): add(pluck(c[h%3]+(12 if q>=n/2 else 0)),t0+(q+h/4)*b,.12+.07*q/n,(-.4,.4)[h%2],'lead',.25)
        r=2 if q<n/3 else 4 if q<n-1 else 8
        for h in range(r): z=(q+h/r)/n; add(snare(int(z*10)),t0+(q+h/r)*b,.07+.2*z*z,0,'drum',.1)
    add(riser(t1-t0),t0,.13,0,'lead',.1)
def melody(t0,b,notes,ch):
    list(groove(t0,b,ch,True,.75)); t=t0; add(crash(),t0,.26,0,'drum',.2)
    for m,l in notes:
        s=round(l*b*.94,3)
        for v,g,p in((0,.20,0),(-12,.06,-.3),(12,.05,.3)): add(sup(m+v,s),t,g,p,'lead',.22)
        t+=l*b
    for j in range(int(sum(n for _,n in ch)*2)):                    # sparkling off-beat answers
        c=CH[ch[min(len(ch)-1,j//8)][0]][1]; add(pluck(c[j%3]+24),t0+(j+.5)*b/2,.035,.6 if j%2 else -.6,'lead',.3)

# 0 .. first spin: claps and keys, then a build under 3-2-1
b=p1/4
for q in range(4):
    K(q*b,.5); add(clap(),(q+.5)*b,.30,0,'drum',.2); add(bassn(41+12*(q%2),.2),q*b,.26,0,'bass')
    for i,m in enumerate([65,69,72,77]): add(piano(m+(0,0,0,2)[q] if q<3 else [64,67,72,76][i]),(q+(0,.0,.5,.0)[q])*b,.12,-.4+i*.27,'keys',.2)
    for h in range(4): add(hat(0),(q+h/4)*b,.07,-.25,'drum')
build(p1+.02,s1,6,['Bb','C'])
add(crash(),s1,.2,0,'drum',.2)
b=(w1-s1)/22; hook(s1,b,[('F',4),('C',4),('Dm',4),('Bb',4)]); build(s1+16*b,w1,6,['Bb','C'])
b=(s2-w1)/14; melody(w1,b,[(77,1.5),(77,.5),(77,1),(81,1),(79,1.5),(77,.5),(79,1),(81,1),(77,1.5),(77,.5),(81,1),(84,1),(86,2)],[('F',4),('C',4),('F',4),('Bb',2)])
for h in range(8): add(snare(h),s2-b*(8-h)/4,.08+.02*h,0,'drum',.1)
add(crash(),s2,.2,0,'drum',.2)
b=(w2-s2)/14; hook(s2,b,[('Dm',4),('Bb',4)],g=.17); build(s2+8*b,w2,6,['Bb','C'])
b=.466; melody(w2,b,[(84,1.5),(81,.5),(81,1),(77,1),(79,1.5),(77,.5),(79,1),(81,1),(77,1.5),(74,.5),(74,1),(72,1)],[('F',4),('C',4),('Bb',2),('C',2)])
e=w2+12*b; K(e,.7); add(crash(),e,.32,0,'drum',.3); add(bassn(41,1.2),e,.34,0,'bass')
for i,m in enumerate([65,69,72,77]): add(sup(m,1.1),e,.10,-.5+i*.33,'lead',.4); add(piano(m),e,.2,0,'keys',.4)
add(clap(),e,.45,0,'drum',.4)

# bass, keys and lead breathe with the kick (light pump), a short room, then the effects on top
g=np.ones(N); h=1-.38*np.exp(-T(.3)*13)
for t in KICKS: i=int(t*SR); n=min(len(h),N-i); g[i:i+n]=np.minimum(g[i:i+n],h[:n])
ir=np.stack([rng.standard_normal(int(1.1*SR))*np.exp(-T(1.1)*6) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); n=N+len(ir)
wet=np.fft.irfft(np.fft.rfft(S,n,0)*np.fft.rfft(ir,n,0),n,0)[:N]; wet=np.stack([filt(wet[:,c],250,7500) for c in(0,1)],1)
mus=B['drum']*.9+(B['bass']*.62+B['keys']*1.9+B['lead']*2.5+wet*1.3)*g[:,None]
fx=np.load(d+'/fx.npy')[:N]
def rms(x,a,b): return 20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
mus*=10**((-17.5-rms(mus,s1,w2))/20)
for k,v in B.items(): print(k,round(rms(v,s1,w2),1),end='  ')
print('\nmusic / effects dB:',[(a,round(rms(mus,a,z)),round(rms(fx,a,z))) for a,z in((0,1.6),(1.7,4.2),(4.3,9),(11,14.4),(14.5,20),(21,24),(24,27.6),(27.7,33))])
x=mus+fx*1.15
# smooth limiter: gain follows the peaks 5 ms ahead, so drums stay clean
c=.78; x*=.92; pk=np.abs(x).max(1); w=int(.005*SR); m=pk.copy(); k=1
while k<w: m[:-k]=np.maximum(m[:-k],m[k:]); k*=2
need=np.minimum(1,c/np.maximum(m,1e-9)); gr=np.empty(N//48+2); gr[:]=1; q=1.
mn=np.minimum.reduceat(need,np.arange(0,N,48))
for i,v in enumerate(mn): q=min(v,q+(1-q)*.012); gr[i]=q
gn=np.minimum(np.interp(np.arange(N),np.arange(len(mn))*48+24,gr[:len(mn)]),need); print('limiter: most',round(20*np.log10(gn.min()),1),'dB, average',round(20*np.log10(gn.mean()),2))
x=np.clip(x*gn[:,None],-c,c); z=int(.5*SR); x[-z:]*=np.linspace(1,0,z)[:,None]
for nme,y in((sys.argv[3],x),(d+'/party-only.wav',mus)):
    with wave.open(nme,'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
print('tempo',[round(60/v,1) for v in((w1-s1)/22,(s2-w1)/14,(w2-s2)/14,.466)])
M=B['lead']*2.5*g[:,None]; R=(B['drum']*.9+B['bass']*.62)
print('winner tune against drums+bass, 300 Hz to 5 kHz:',[round(rms(np.stack([filt(M[:,0],300,5000)]*2,1),a,z)-rms(np.stack([filt(R[:,0],300,5000)]*2,1),a,z),1) for a,z in((s1,w1),(w1,s2),(w2,w2+5.5))],'dB')
