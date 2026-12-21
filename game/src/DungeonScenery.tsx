import { poolRockPath } from './dungeonGeometry';
import type { DungeonRoom } from './dungeonState';

export function DungeonScenery({ room }: { room: DungeonRoom }) {

  const springEmpty = room.kind === 'spring' && room.springUses >= 5;
  return <g className={'room-scenery room-' + room.kind} pointerEvents="none" aria-hidden="true">
    <defs>
      <radialGradient id="spring-water"><stop stopColor="#b3f3df"/><stop offset=".55" stopColor="#508f9b"/><stop offset="1" stopColor="#234f5b"/></radialGradient>
      <radialGradient id="warm-water"><stop stopColor="#e7d5b0"/><stop offset=".65" stopColor="#9baf96"/><stop offset="1" stopColor="#506e62"/></radialGradient>
      <radialGradient id="gas-cloud"><stop stopColor="#b7c276" stopOpacity=".32"/><stop offset="1" stopColor="#879758" stopOpacity="0"/></radialGradient>
    </defs>
    {(room.kind === 'spring' || room.kind === 'recovery') && <g>
      <ellipse cx="720" cy="719" rx="212" ry="48" fill="#202e27" opacity=".5"/>
      <path d={poolRockPath} fill="#7a7b67" stroke="#a3a086" strokeWidth="2"/>
      <ellipse cx="720" cy="685" rx="180" ry="43" fill={springEmpty ? '#3b3930' : room.kind === 'spring' ? 'url(#spring-water)' : 'url(#warm-water)'}/>
      {!springEmpty && <><ellipse className="water-ripple" cx="720" cy="683" rx="110" ry="24" fill="none" stroke="#deead2" strokeOpacity=".55" strokeWidth="2"/>
      <path d="M589 680q54-17 92-8m54 22q62 9 101-10M644 706l40 3" fill="none" stroke="#dcf3dc" strokeOpacity=".55" strokeWidth="2"/></>}
      <path d="m552 665 22-16 31 5m236 69 37-9 5-14m-249 25-35-7" fill="none" stroke="#424d3c" strokeWidth="4"/>
      {room.kind === 'spring' ? <g>
        <path d="m640 637-9-53 19-31 15 42-12 42m131 1 6-30 17-16 8 29-14 22" fill="#92d6cb" stroke="#d0f1dc" strokeWidth="2"/>
        {!springEmpty && [0,1,2,3,4].map(i => <circle key={i} className="spring-mote" cx={655+i*36} cy={622-i%3*22} r="3" fill="#c9f9e6" style={{ animationDelay: i * -.4 + 's' }}/>) }
      </g> : !room.recovered && <g fill="none" stroke="#e4dfc9" strokeWidth="10" strokeLinecap="round" opacity=".35">
        {[630,720,810].map((x,i)=><path key={x} className="hot-spring-steam" d={'M'+x+' 654q-25-27 0-50t0-51'} style={{ animationDelay: i * -.8 + 's' }}/>) }
      </g>}
    </g>}
    {room.kind === 'herbs' && <g>
      <ellipse cx="720" cy="703" rx="210" ry="47" fill="#3f5130"/>
      <ellipse cx="720" cy="695" rx="182" ry="34" fill="#53653a"/>
      {!room.gathered && [560,610,665,718,773,826,877].map((x,i)=><g key={x} transform={'translate('+x+' '+(701+i%2*13)+') scale('+(0.7+i%3*.16)+')'}>
        <path d="M0 0Q-6-33 0-73" stroke="#a7bd75" strokeWidth="3" fill="none"/>
        <path d="M-2-22Q-43-23-35-46Q-7-45-2-22M-2-40Q30-43 33-65Q7-66-2-40M0-59Q-25-67-16-84Q5-78 0-59" fill="#7e9a57" stroke="#b5bf83" strokeWidth="1"/>
        <circle cy="-77" r="5" fill={i%2?'#b5b9d7':'#d1c08b'}/>
      </g>)}
    </g>}
    {room.kind === 'trap' && <g>
      <path d="m510 714 66-23 48 9 50-29 48 12 62-27 49 29 94 5-47 28-60-2-42 28-58-17-82 24-47-15Z" fill="#242e21" stroke="#838164" strokeWidth="2"/>
      {[470,600,730,860,990].map((x,i)=><g key={x} className="poison-cloud" style={{ animationDelay: i * -.7 + 's' }}>
        <ellipse cx={x} cy={654+i%2*25} rx="160" ry="80" fill="url(#gas-cloud)"/>
        <ellipse cx={x+20} cy="585" rx="95" ry="75" fill="url(#gas-cloud)"/>
      </g>)}
    </g>}
  </g>;
}
