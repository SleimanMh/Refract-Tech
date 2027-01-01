# Sound for the recorded draw, timed to the picture. usage: sound.py track.npy draws.json out_dir
# track.npy: one row per 1/60 s, [lit sector, how coral it is, ...], measured from the recording.
import numpy as np, sys, wave, json
J=json.load(open(sys.argv[2])); SR=48000; D=J['length']; N=int(SR*D); rng=np.random.default_rng(31)
trk=np.load(sys.argv[1]); out=sys.argv[3]
lit=np.where(trk[:,1]>70,trk[:,0],-1).astype(int); ch=np.flatnonzero(np.diff(lit))+1
TICKS=[(c/60,lit[c]) for c in ch if lit[c]>=0]
# (press, spin starts, winner shown, button pressed on the winner screen, countdown numbers)
DRAWS=J['draws']; LAST=len(DRAWS)-1

bus={k:np.zeros((N,2)) for k in ('fx','tune','bed')}; sends={k:np.zeros((N,2)) for k in bus}
def add(x,t,g=1,pan=0,to='fx',rev=.18):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]
    if not len(x): return
    st=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.2
    bus[to][i:i+len(x)]+=st; sends[to][i:i+len(x)]+=st*rev
T=lambda d:np.arange(int(d*SR))/SR
mid=lambda m:440*2**((m-69)/12)
def filt(x,lo=0,hi=1e9,soft=.25):
    n=len(x); f=np.fft.rfftfreq(2*n,1/SR); X=np.fft.rfft(x,2*n)
    if lo: X=X/(1+(lo/np.maximum(f,1))**4)
    if hi<SR/2: X=X/(1+(f/hi)**4)
    return np.fft.irfft(X,2*n)[:n]
noise=lambda d:rng.standard_normal(int(d*SR))
def sweep(f0,f1,d,p=1): t=T(d); f=f0*(f1/f0)**((t/d)**p); return np.sin(2*np.pi*np.cumsum(f)/SR)
def fade(x,a=.004,r=.02): n=len(x); a,r=int(a*SR),int(r*SR); x=x.copy(); x[:a]*=np.linspace(0,1,a); x[-r:]*=np.linspace(1,0,r); return x

def box(m,d=1.3):
    t=T(d); f=mid(m); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*4)+.3*np.sin(2*np.pi*f*2.003*t)*np.exp(-t*7)+.16*np.sin(2*np.pi*f*5.41*t)*np.exp(-t*38),.002)
def bell(m,d=4):
    t=T(d); f=mid(m); return fade(sum(k*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*q) for r,k,q in [(.5,.6,.9),(1,1,1.1),(1.19,.5,1.8),(1.5,.35,2.2),(2,.5,2.4),(2.74,.25,4.5),(4.1,.15,8)]),.003,.3)
def clock(hi): t=T(.05); return filt(noise(.05),1800,7000)*np.exp(-t*190)*.6+np.sin(2*np.pi*(2300 if hi else 1750)*t)*np.exp(-t*150)*.7
def tap(): t=T(.12); return np.sin(2*np.pi*(520-900*t)*t)*np.exp(-t*55)+filt(noise(.12),2500)*np.exp(-t*260)*.35
def thump(f=62,d=.5): t=T(d); return fade(np.sin(2*np.pi*(f*t+f*.09*(1-np.exp(-t*28))))*np.exp(-t*9),.002)
def whoosh(d,peak=.6,lo=400,hi=6000):
    t=T(d)/d; e=np.where(t<peak,(t/peak)**2,((1-t)/(1-peak))**1.6); x=noise(d); n=8; y=np.zeros(len(x))
    for k in range(n): c=lo*(hi/lo)**(k/(n-1)); y+=filt(x,c*.7,c*1.4)*np.exp(-((t*(n-1)-k)/1.6)**2)
    return y*e
def boom(d=1.5):
    t=T(d); x=noise(d); return fade(filt(x,40,260)*np.exp(-t*4)*2.2+filt(x,300,2600)*np.exp(-t*13)*.7+thump(52,d)*.9,.001)
def crackle(d=1.0):
    y=np.zeros(int(d*SR)); g=filt(noise(.012),3000,11000)*np.exp(-T(.012)*420)
    for t in rng.beta(1.3,2.4,70)*(d-.02): i=int(t*SR); y[i:i+len(g)]+=g*rng.uniform(.2,1)
    return y
def whistle(d=.42): t=T(d); return sweep(900,2700,d,.7)*(t/d)**1.2*np.minimum(1,(d-t)/.04)*(1+.15*np.sin(2*np.pi*26*t))
def shimmer(d=1.6):
    y=np.zeros(int((d+.6)*SR))
    for k in range(26): x=box(rng.choice([89,91,93,96,98,101,103]),.5); i=int(rng.uniform(0,d)*SR); y[i:i+len(x)]+=x*rng.uniform(.1,.5)*(1-i/SR/d*.6)
    return y
def clap(): 
    c=rng.uniform(900,1900); d=.05; t=T(d); return filt(noise(d),c*.6,c*1.7)*np.exp(-t*rng.uniform(80,150))
def applause(t0,d,g):
    pool=[clap() for _ in range(40)]
    for side in range(34):                       # 34 people, each with their own tempo and place in the room
        t=rng.uniform(0,.5); per=rng.uniform(.17,.27); pan=rng.uniform(-.9,.9); a=rng.uniform(.3,1)
        while t<d:
            e=min(1,t/.5)*min(1,(d-t)/1.1); add(pool[rng.integers(40)],t0+t,g*a*max(0,e),pan,rev=.25); t+=per*rng.uniform(.9,1.1)

# ---- roll call and spins
SC=[72,74,77,79,81,84,86,89,86,84,81,79]; last=-1
for t,s in TICKS:
    spin=next((d for d in DRAWS if d[1]-.05<=t<=d[2]),None)
    if spin is None:
        if t<DRAWS[0][0]: add(box(SC[s]),t,.30,.4*np.sin(s*np.pi/6)); add(clock(0),t,.28)
        continue
    u=(t-spin[1])/(spin[2]-spin[1]-.42); pan=.6*np.sin(s*np.pi/6)
    add(clock(s%2),t,.20+.22*u,pan,rev=.1)
    if t-last>.045: add(box(SC[s]),t,.10+.15*u,pan); last=t
for k,(press,spin,win,nxt,cnt) in enumerate(DRAWS):
    add(tap(),press,.5); add(tap(),nxt,.5); add(whoosh(.45),nxt,.10)
    for i in range(cnt):
        t=press+.02+i*.85; n=cnt-i
        add(thump(58,.7),t,.75); add(box({3:72,2:77,1:84}[n]),t,.34); add(whoosh(.32,.8),t-.26,.09)
    add(whoosh(.9,.35),spin-.15,.26)
    # suspense: heartbeat that quickens, a soft roll and a riser, then a breath of silence before the name
    a=spin+(win-spin)*.55; t=a
    while t<win-.35:
        q=(t-a)/(win-a); add(thump(54,.35),t,.34+.34*q,rev=.05); add(thump(48,.35),t+.17,.24+.24*q,rev=.05); t+=.86-.36*q
    d=win-.12-a; t=T(d)/d; roll=np.zeros(int(d*SR)); p=0
    while p<d-.05:
        h=filt(noise(.05),180,3200)*np.exp(-T(.05)*70); i=int(p*SR); roll[i:i+len(h)]+=h*rng.uniform(.7,1); p+=.052
    add(fade(roll*t**2.2,.01,.03),a,.26,rev=.25)
    r=min(2.1,d); tt=T(r)/r; add(fade((sweep(220,880,r)+.5*sweep(331,1322,r))*tt**2.5,.01,.03),win-.12-r,.07,rev=.35)
    # the name
    big=k==0; add(boom(1.8),win,.62 if big else .5); add(bell(53+(0,5,0)[k]),win,.30 if big else .22); add(shimmer(),win+.05,.13,.2)
    if big: add(bell(53),win+1.7,.16)
    n=13 if big else 7
    for i in range(n):                           # the page's own firework times
        t=win+.06+i*(.43 if big else .26); pan=rng.uniform(-.8,.8)
        if i%2==0: add(whistle(),t-.42,.045,pan)
        if i: add(boom(1.2),t,rng.uniform(.17,.27),pan,rev=.35)
        add(crackle(),t+.12,.10,pan,rev=.3)
    applause(win+.15,5.0,.13)
add(shimmer(1.2),0.0,.10); add(whoosh(1.0,.5),0.0,.10)

# ---- "Auld Lang Syne" (traditional), one phrase for each winner
P=[[(72,1),(77,1.5),(77,.5),(77,1),(81,1),(79,1.5),(77,.5),(79,1),(81,1),(77,1.5),(77,.5),(81,1),(84,1),(86,3)],
   [(86,1),(84,1.5),(81,.5),(81,1),(77,1),(79,1.5),(77,.5),(79,1),(86,1),(84,1.5),(81,.5),(81,1),(84,1),(86,3)],
   [(86,1),(84,1.5),(81,.5),(81,1),(77,1),(79,1.5),(77,.5),(79,1),(81,1),(77,1.5),(74,.5),(74,1),(72,1),(77,3.5)]]
H=[[41,36,41,46],[41,36,41,46],[41,36,46,41]]; CH={41:[65,69,72],36:[64,67,72],46:[65,70,74]}
def pad(ns,d): 
    t=T(d); y=sum(np.sin(2*np.pi*mid(n)*r*t+n)*g for n in ns for r,g in((1,1),(1.004,.8),(2,.25),(3,.08))); return y*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.25)
def bass(m,d): t=T(d); f=mid(m); return fade((np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*np.exp(-t*2.4),.006,.05)
def hand(): t=T(.16); return filt(noise(.16),800,5000)*(np.exp(-t*34)+.7*np.exp(-np.abs(t-.012)*300))
ORDER=[0,2] if LAST==1 else [0,1,2]; P=[P[i] for i in ORDER]; H=[H[i] for i in ORDER]
B=.315; END=[]
for k,d in enumerate(DRAWS):
    t0=d[2]+.12; t=0
    for m,l in P[k]:
        add(box(m,1.6),t0+t*B,.32,-.1,'tune',.3); add(box(m+12,1),t0+t*B,.08,.25,'tune',.3); add(box(m-12,1.2),t0+t*B,.09,0,'tune',.2); t+=l
    for b in range(4):
        w=t0+(1+4*b)*B; L=(3.2 if b==3 else 4)*B
        add(pad(CH[H[k][b]],L+.2),w,.030,0,'tune',.35); add(bass(H[k][b],L*.55),w,.30,0,'tune',.05)
        if b<3: add(bass(H[k][b]+7,L*.5),w+2*B,.22,0,'tune',.05)
        for q in range(4 if b<3 else 3):
            if q%2: add(hand(),w+q*B,.12,.15,'tune',.2)
            add(filt(noise(.05),6000)*np.exp(-T(.05)*90),w+(q+.5)*B,.05,-.3,'tune',.1)
    END.append(t0+16.4*B)

# last chord, left to ring
t=END[-1]
if t<D-.8:
    for i,m in enumerate([65,69,72,77,81,84,89]): add(box(m,1.8),t+i*.055,.22,-.5+i*.16,'tune',.4)
    add(pad([53,65,69,72],min(1.9,D-t)),t,.035,0,'tune',.4); add(bass(41,1.6),t,.30,0,'tune',.1); add(bell(65,2.5),t,.10,0,'tune',.4)

# ---- the light groove between winners (second version only), level from start to end
b=.27; prog=[(41,[65,69,72]),(38,[62,65,69]),(46,[58,62,65]),(36,[60,64,67])]
def pizz(m): t=T(.4); f=mid(m); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*16))*np.exp(-t*12),.002)
for s,e in [(END[k-1] if k else 0,d[2]) for k,d in enumerate(DRAWS)]:
    n=int(round((e-s)/b)); st=(e-s)/n
    for i in range(n):
        t=s+i*st; root,c=prog[(i//8)%4]; j=i%8
        if j in(0,3,6): add(bass(root,.36),t,.20,0,'bed',.03)
        add(pizz([c[0],c[1],c[2],c[1],c[0]+12,c[2],c[1],c[2]][j]),t,.11,.35 if i%2 else -.35,'bed',.2)
        if j==0: add(pad(c,st*8+.1),t,.012,0,'bed',.3)
        if j%4==0: add(thump(56,.25),t,.22,0,'bed',.02)
        if j%4==2: add(filt(noise(.06),1500,6000)*np.exp(-T(.06)*70),t,.09,.1,'bed',.15)
        if i%2: add(filt(noise(.03),7000)*np.exp(-T(.03)*150),t,.05,-.2,'bed',.05)

# ---- room, level, files
ir=np.stack([rng.standard_normal(int(1.9*SR))*np.exp(-T(1.9)*3.6) for _ in range(2)],1); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
def rev(x): n=N+len(ir); y=np.fft.irfft(np.fft.rfft(x,n,0)*np.fft.rfft(ir,n,0),n,0)[:N]; return np.stack([filt(y[:,c],180,6500) for c in(0,1)],1)
wet={k:rev(v)*.9 for k,v in sends.items()}
np.save(f'{out}/fx.npy',(bus['fx']+wet['fx']).astype(np.float32))       # effects alone, for party.py
for name,g in(('effects',0),('music',1)):
    x=bus['fx']+bus['tune']+wet['fx']+wet['tune']+g*(bus['bed']+wet['bed'])
    x=np.tanh(x*1.25)/1.25; e=int(1.0*SR); x[-e:]*=np.linspace(1,0,e)[:,None]**1.3
    x*=.76/np.abs(x).max()
    with wave.open(f'{out}/{name}.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
print('ticks',len(TICKS),'tune ends',[round(e,2) for e in END])
