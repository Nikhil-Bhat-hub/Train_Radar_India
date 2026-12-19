"""Pack a local national GTFS snapshot for the timetable explorer."""
import io,sys,csv,json,math,zipfile,gzip,collections,heapq,pathlib,datetime
root=pathlib.Path(__file__).parent
if len(sys.argv)!=2:
    sys.exit('Usage: python prepare.py path/to/gtfs.zip')
z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()) if sys.argv[1]=='-' else sys.argv[1])
def table(name):
    return csv.DictReader(io.TextIOWrapper(z.open(name+'.txt'),encoding='utf-8-sig'))
def date(s):
    return (datetime.datetime.strptime(s,'%Y%m%d').date()-datetime.date(1970,1,1)).days
def minutes(s):
    h,m,*_=s.split(':')
    return int(h)*60+int(m)
stops=[]; ids={}
for s in table('stops'):
    if not s['stop_lon'] or not s['stop_lat']:continue
    lon,lat=float(s['stop_lon']),float(s['stop_lat'])
    if not(65<lon<99 and 5<lat<39):continue
    ids[s['stop_id']]=len(stops)
    stops.append([s['stop_code'] or s['stop_id'],s['stop_name'].strip().title(),round(lon,5),round(lat,5)])
cal={}
for a in table('calendar'):
    cal[a['service_id']]=[sum(int(a[d])<<i for i,d in enumerate('sunday monday tuesday wednesday thursday friday saturday'.split())),date(a['start_date']),date(a['end_date'])]
names={r['route_id']:' '.join(r['route_long_name'].split()) for r in table('routes')}
rows=collections.defaultdict(list)
for r in table('stop_times'):
    if r['stop_id'] not in ids:continue
    rows[r['trip_id']].append([ids[r['stop_id']],minutes(r['arrival_time']),minutes(r['departure_time']),round(float(r['shape_dist_traveled'] or 0))])
def dist(a,b):
    x,y=stops[a][2:];u,v=stops[b][2:]
    return math.hypot((x-u)*111*math.cos(math.radians((y+v)/2)),(y-v)*111)
services=[]; edges=collections.Counter()
for r in table('trips'):
    num=r['route_id']; name=names[num];trip=rows[r['trip_id']]
    if r['service_id'] not in cal or len(trip)<2:continue
    if any(p[2]>q[1] or p[2]<p[1] for p,q in zip(trip,trip[1:])): continue
    for p,q in zip(trip,trip[1:]):
        a,b=p[0],q[0]; d=dist(a,b)
        if a!=b and d<=65 and d<=(q[3]-p[3])*1.3+4:edges[min(a,b),max(a,b)]+=1
    services.append([num,name,*cal[r['service_id']],sum(trip,[])])
# Prefer a chain of intermediate stations over long straight lines for express services.
g=collections.defaultdict(list)
for (a,b),cnt in edges.items():
    d=dist(a,b)
    weight=d*(1+min(2,(d/37)**1.4))+.24
    g[a].append((b,weight,d));g[b].append((a,weight,d))
segments=collections.defaultdict(dict)
for *_,t in services:
    for i in range(4,len(t),4):
        a,b=sorted((t[i-4],t[i]))
        if a!=b and dist(a,b)>10:segments[a][b]=t[i+3]-t[i-1]
paths={}
for a,targets in segments.items():
    visited=set(); todo=[(0.,a,0.,[])];remain=len(targets)
    while todo and remain:
        w,v,d,via=heapq.heappop(todo)
        if v in visited:continue
        visited.add(v)
        if v in targets:
            remain-=1
            if via and d<=max(dist(a,v),targets[v])*1.19+5:
                paths[str(a)+'-'+str(v)]=via
        for b,cost,km in g[v]:
            if b not in visited:heapq.heappush(todo,(w+cost,b,d+km,via+[v] if v!=a else via))
feed=next(table('feed_info'))
data=dict(stops=stops,services=services,paths=paths,version=feed['feed_version'],start=feed['feed_start_date'],end=feed['feed_end_date'])
(root/'assets').mkdir(exist_ok=True)
(root/'assets/rail.gz').write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),compresslevel=7,mtime=0))
print(len(stops),len(services),len(paths))
