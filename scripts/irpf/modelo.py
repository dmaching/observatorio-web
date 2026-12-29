"""IRPF sobre el salario en España, 2007-2027.
Asalariado soltero, sin hijos, <65, sin otras rentas, contrato indefinido, año completo.
Tarifa = escala estatal + autonómica supletoria/equivalente (salvo variante Canarias).
"""
INF=float('inf')
# IPC: variación de medias anuales (%), INE. 2026 = media de tasas ene-nov (provisional).
RATE={2008:4.08,2009:-.29,2010:1.80,2011:3.20,2012:2.45,2013:1.41,2014:-.15,2015:-.50,2016:-.20,2017:1.96,
 2018:1.67,2019:.70,2020:-.32,2021:3.09,2022:8.39,2023:3.53,2024:2.77,2025:2.7,2026:3.6}
IPC={2007:1.}
for y in range(2008,2027): IPC[y]=IPC[y-1]*(1+RATE[y]/100)
def real26(x,y): return x*IPC[2026]/IPC[y]
def nom(x26,y): return x26*IPC[y]/IPC[2026]
SMI={2007:7988.4,2008:8400,2009:8736,2010:8866.2,2011:8979.6,2012:8979.6,2013:9034.2,2014:9034.2,2015:9080.4,
 2016:9172.8,2017:9907.8,2018:10302.6,2019:12600,2020:13300,2021:13370,2022:14000,2023:15120,2024:15876,
 2025:16576,2026:17094,2027:18004}   # 2021: 950 €/mes ene-ago y 965 desde sep -> 9 y 5 pagas aprox.
def tarifa(y):
    if y==2007: return [(17360,.24),(32360,.28),(52360,.37),(INF,.43)]
    t=[17707.2,33007.2,53407.2]
    if y<=2010: return list(zip(t+[INF],[.24,.28,.37,.43]))
    if y==2011: return list(zip(t+[120000.2,175000.2,INF],[.24,.28,.37,.43,.44,.45]))
    if y<=2014: return list(zip(t+[120000.2,175000.2,300000.2,INF],[.2475,.30,.40,.47,.49,.51,.52]))
    t=[12450,20200,35200,60000]
    if y==2015: return [(12450,.195),(20200,.245),(34000,.305),(60000,.38),(INF,.46)]
    r=[.19,.24,.30,.37,.45]
    return list(zip(t+[INF],r)) if y<=2020 else list(zip(t+[300000,INF],r+[.47]))
def minimo(y): return 5050 if y==2007 else 5151 if y<=2014 else 5550
def gastos(y): return 0 if y<=2014 else 2000
def red(r,y):
    if y==2007: return 4000 if r<=9000 else max(2600,4000-.35*(r-9000))
    if y<=2014: return 4080 if r<=9180 else max(2652,4080-.35*(r-9180))
    old=lambda r:3700 if r<=11250 else max(0,3700-1.15625*(r-11250))
    new=lambda r:5565 if r<=13115 else max(0,5565-1.5*(r-13115))
    if y<=2017: return old(r)
    if y==2018: return old(r)+(new(r)-old(r))/2      # régimen transitorio, DA 47ª
    if y<=2022: return new(r)
    if y==2023: return 6498 if r<=14047.5 else max(0,6498-1.14*(r-14047.5))
    if r<=14852: return 7302
    return 7302-1.75*(r-14852) if r<=17673.52 else max(0,2364.34-1.14*(r-17673.52))
def ded(b,base,y):
    if y in(2008,2009): return 400
    if 2010<=y<=2014: return 400 if base<=8000 else max(0,400-.1*(base-8000))
    d={2025:(340,16576),2026:(590.89,17094),2027:(1033.58,18004)}.get(y)
    return 0 if d is None else max(0,d[0]-.2*max(0,b-d[1]))
def ss_t(y): return {2023:.0645,2024:.0647,2025:.0648,2026:.065,2027:.0652}.get(y,.0635)
def esc(b,t):
    c=p=0
    for h,r in t:
        c+=max(0,min(b,h)-p)*r; p=h
        if b<=h: break
    return c
CAN=[(13748,.09),(19422,.115),(35924,.14),(57566,.185),(93268,.235),(123745,.25),(INF,.26)]
def cuota(b,y,k=1,canarias=False,lenta=False):
    """k>1: indexa tramos, mínimo personal y gastos de 2.000 €.
    lenta: escenario ilustrativo para 2026; la reducción pierde 0,60 € (hoy 1,75 y 1,14) por
    euro de rendimiento neto y la deducción 0,05 € (hoy 0,20) por euro bruto."""
    n=b*(1-ss_t(y)); r=max(0,7302-.6*max(0,n-14852)) if lenta else red(n,y); base=max(0,n-gastos(y)*k-r)
    t=[(h*k,r) for h,r in tarifa(y)]; m=minimo(y)*k
    if canarias:
        e=[(h,r/2) for h,r in t]
        q=max(0,esc(base,e)-esc(m,e))+max(0,esc(base,CAN)-esc(5606,CAN))
    else: q=max(0,esc(base,t)-esc(m,t))
    d=max(0,590.89-.05*max(0,b-17094)) if lenta else ded(b,base,y)
    return max(0,q-d)
def neto(b,y,**kw): return b*(1-ss_t(y))-cuota(b,y,**kw)
