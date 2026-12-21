const adultTrunk = 'M-51 4Q-27-6-23-34C-20-63-24-91-15-137Q-16-211-39-277L-9-277Q13-204 17-138C8-90 14-58 20-29Q28-6 48 5Q28 3 16-1Q5 10-9 6Q-24 3-51 4Z';
const ancientTrunk = 'M-99 5Q-78-5-62-25C-56-48-65-79-59-110Q-54-145-30-173Q-5-210-35-267Q-49-306-55-347L-23-347Q-17-306 5-273Q40-210 9-155C2-126 29-96 36-60Q43-28 60-13Q77 1 96 6L72 4Q58 1 49-5L58 7Q35 4 23-1L8 10Q-10 9-22 1L-36 7-43 0Q-64 7-79 7L-69 1Q-86 6-99 5Z';
import type { TreeStage } from './treeState';

function LeafSpray({ x, y, size = 1, angle = 0 }: { x: number; y: number; size?: number; angle?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
    <g className="tree-leaf-flutter">
    <path d="M0 8Q3-12 0-39" fill="none" stroke="#8c9650" strokeWidth="1.4"/>
    {[-1,1].map(side => <g key={side}>
      {[0,1,2].map(i => <g key={i} transform={`translate(0 ${-i*12}) scale(${side} 1)`}>
        <path d="M0 0Q13-22 27-17Q24-2 0 0Z" fill={i%2?'#9bb957':'#6c934b'} stroke="#c0ce7b" strokeOpacity=".3" strokeWidth=".6"/>
        <path d="M2-2 21-14" stroke="#d0d895" strokeOpacity=".4" strokeWidth=".7"/>
      </g>)}
    </g>)}
    <path d="M0-30Q-10-49 2-59Q13-43 0-30" fill="#aac966"/>
    </g>
  </g>;
}

// Layered leaf silhouettes and individually lit leaves avoid a flat, cloud-like crown.
function Crown({ x, y, rx, ry, shade = 0 }: { x: number; y: number; rx: number; ry: number; shade?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${rx/100} ${ry/65})`}>
    <g className="tree-crown-breeze" style={{ animationDelay: `${(x % 7) - 7}s` }}>
    <path d="M-97 15Q-107 2-94-9Q-105-24-80-29Q-85-47-57-43Q-53-64-27-53Q-12-74 11-57Q32-70 47-48Q69-58 75-32Q103-34 93-9Q114 4 97 20Q108 40 76 40Q67 61 43 51Q26 74 4 57Q-18 70-36 51Q-63 61-71 38Q-99 44-91 24Z" fill={['#294e3c','#356042','#426d45'][shade%3]}/>
    <path d="M-85-13Q-64-40-46-29Q-30-53-12-42Q4-59 23-43Q45-48 59-28Q77-28 82-9Q60-19 43-8Q22-24 1-13Q-20-25-43-9Q-62-19-85-13Z" fill="#739452" opacity=".45"/>
    {Array.from({length:45},(_,i)=>{
      const angle=i*2.39996;
      const radius=Math.sqrt((i+.5)/45);
      const lx=Math.cos(angle)*radius*91;
      const ly=Math.sin(angle)*radius*52;
      return <path key={i} transform={`translate(${lx} ${ly}) rotate(${(i*47)%150-75})`} d="M-8 3Q-5-9 9-5Q6 5-8 3Z" fill={['#8fae62','#597e49','#b5c479','#71964f','#416b41'][i%5]} opacity={.4+(i%3)*.15}/>;
    })}
    </g>
  </g>;
}

export function GrownTree({ stage }: { stage: Exclude<TreeStage, '씨앗' | '새싹'> }) {
  if (stage === '묘목') return <g transform="translate(720 674)">
    <g fill="none" stroke="url(#world-bark)" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-2-6Q3-66-2-145L20-204" strokeWidth="12"/>
      <path d="M-1-91Q-29-107-72-111M-1-151Q-32-168-39-190M1-99Q36-128 72-134L75-150" strokeWidth="5"/>
      <path d="M-41-108-51-126M41-126 49-146M5-163-8-179" strokeWidth="2.5"/>
    </g>
    <path d="M-7-21Q-8-6-17 1L-3-2 4 2 16 2Q5-8 5-21Z" fill="url(#world-bark)"/>
    <path d="M-1-7 1-85-2-142 16-192M-3-95-37-109M3-107 46-130" fill="none" stroke="#c1a36b" strokeWidth="1.1" opacity=".55"/>
    {[[-72,-107,.8,-65],[-35,-113,.7,-30],[57,-128,.85,62],[-34,-171,.7,-35],[17,-190,.78,12],[-8,-73,.65,-40],[14,-54,.64,65],[-5,-132,.6,22]].map(([x,y,size,angle],i)=><LeafSpray key={i} x={x} y={y} size={size} angle={angle}/>)}
  </g>;
  const ancient = stage === '거목';
  if (!ancient) return <g transform="translate(720 674) scale(.984)">

    <defs><mask id="adult-wood-mask" maskUnits="userSpaceOnUse" x="-370" y="-550" width="740" height="600">    <g color="#fff" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
      <path d={adultTrunk} fill="currentColor" stroke="none"/>
      <path d="M0-135Q-36-178-84-198L-125-253M1-181Q45-215 85-248L105-291M-9-216 29-293" strokeWidth="16"/>
      <path className="tree-tip-breeze" d="M-78-199-127-208-160-246M70-237 137-253 154-279M-23-266-56-300" strokeWidth="7"/>
    </g>
</mask>
      <radialGradient id="tree-hollow-depth" gradientUnits="userSpaceOnUse" cx="-10" cy="-132" r="44" fx="-7" fy="-125"><stop stopColor="#766744"/><stop offset=".35" stopColor="#39402b"/><stop offset=".7" stopColor="#142017"/><stop offset="1" stopColor="#070f0c"/></radialGradient>
    </defs>
    <g fill="none" stroke="url(#world-bark)" strokeLinecap="round" strokeLinejoin="round">
      <path d={adultTrunk} fill="url(#world-bark)" stroke="none"/>
      <path d="M0-135Q-36-178-84-198L-125-253M1-181Q45-215 85-248L105-291M-9-216 29-293" strokeWidth="16"/>
      <path className="tree-tip-breeze" d="M-78-199-127-208-160-246M70-237 137-253 154-279M-23-266-56-300" strokeWidth="7"/>
    </g>

    <g mask="url(#adult-wood-mask)">
    <path d="M-6-3Q-4-75 6-123L-3-189M8-32Q3-58 12-86M-20-8-34 0M-5-165-48-201" fill="none" stroke="#b5a06b" strokeWidth="2.5" opacity=".65"/>
    </g>
    {[[-119,-252,64,49,0],[112,-265,73,54,0],[-63,-307,76,58,1],[44,-321,80,63,2],[-138,-218,50,36,1],[128,-222,62,42,1],[-52,-253,78,54,1],[34,-264,78,57,2],[-9,-337,56,43,2]].map(([x,y,rx,ry,shade],i)=><Crown key={i} x={x} y={y} rx={rx} ry={ry} shade={shade}/>)}
    <path d="M-3-112Q-16-116-25-133" stroke="#80734b" strokeWidth="3" fill="none"/>
    <LeafSpray x={-21} y={-128} size={.55} angle={-55}/>
  </g>;
  return <g transform="translate(720 674) scale(1.2)">
    {/* An old spreading tree: buttress roots, a twisted trunk and horizontal boughs. */}

    <defs><mask id="ancient-wood-mask" maskUnits="userSpaceOnUse" x="-370" y="-550" width="740" height="600">    <g color="#fff" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
      <path d={ancientTrunk} fill="currentColor" stroke="none"/>
      <path d="M-15-194Q-67-254-132-260T-242-308M-5-245Q68-290 140-288T251-334" strokeWidth="25"/>
      <path d="M-21-284Q-67-346-116-382M-13-288Q27-354 65-414M-127-260-157-335-195-358M131-289 160-366 198-387" strokeWidth="14"/>
      <path className="tree-tip-breeze" d="M-199-294-267-297M-75-327-176-365M39-370-9-422M206-312 279-364M-155-330-106-379" strokeWidth="5"/>
    </g>
</mask>
      <radialGradient id="tree-hollow-depth" gradientUnits="userSpaceOnUse" cx="-10" cy="-132" r="44" fx="-7" fy="-125"><stop stopColor="#766744"/><stop offset=".35" stopColor="#39402b"/><stop offset=".7" stopColor="#142017"/><stop offset="1" stopColor="#070f0c"/></radialGradient>
    </defs>
    <g fill="none" stroke="url(#world-bark)" strokeLinecap="round" strokeLinejoin="round">
      <path d={ancientTrunk} fill="url(#world-bark)" stroke="none"/>
      <path d="M-15-194Q-67-254-132-260T-242-308M-5-245Q68-290 140-288T251-334" strokeWidth="25"/>
      <path d="M-21-284Q-67-346-116-382M-13-288Q27-354 65-414M-127-260-157-335-195-358M131-289 160-366 198-387" strokeWidth="14"/>
      <path className="tree-tip-breeze" d="M-199-294-267-297M-75-327-176-365M39-370-9-422M206-312 279-364M-155-330-106-379" strokeWidth="5"/>
    </g>

    <g mask="url(#ancient-wood-mask)">
    <g className="ancient-root-ridges">
      <path d="M-36-91Q-31-53-47-23L-79 7Q-57 1-39-13Q-22-47-36-91Z" fill="#3f432e" opacity=".42"/>
      <path d="M-14-69Q-24-32-22 1L-8 8Q-20-27-14-69Z" fill="#4b4730" opacity=".38"/>
      <path d="M13-79Q13-34 23-1L39 4Q22-24 13-79Z" fill="#4a432d" opacity=".38"/>
      <path d="M32-63Q38-28 49-5L72 4Q52-9 44-30Z" fill="#4a432d" opacity=".35"/>
      <path d="M-34-78Q-31-43-46-22L-69 1M-12-57Q-18-22-8 4M15-66Q16-28 30-4M35-49Q40-23 56-11" fill="none" stroke="#baa271" strokeWidth="2" opacity=".5"/>
    </g>
    <path d="M-76-10Q-40-36-33-75T-14-149Q20-203-12-258M7-7Q-18-58 5-100T18-173M40-7Q8-37 24-79M-16-10Q-31-43-22-78M-26-176Q-63-234-117-248M8-250Q69-281 119-277" fill="none" stroke="#bdac76" strokeWidth="3" opacity=".6"/>
    <g fill="none" stroke="#554c34" strokeWidth="1.4" opacity=".5">
      <path d="M-27-30Q-38-76-22-112M9-89Q37-145 15-191M-16-209-39-246M-57-240-99-257M52-277 105-286M-4-30 1-56"/>
    </g>
    <path d="M-21-119Q-45-145-18-176Q3-157-21-119Z" fill="url(#tree-hollow-depth)" stroke="#655b3d" strokeWidth="3"/>
    <path d="M-18-174Q2-155-21-120" fill="none" stroke="#b7a16a" strokeWidth="1.7" opacity=".8"/>
    </g>
    {[[-93,-398,77,61,1],[3,-422,79,57,1],[98,-396,75,58,1],[-235,-323,80,45,0],[235,-339,84,48,0],[-161,-371,91,56,0],[149,-394,101,60,1],[-61,-390,98,62,1],[55,-414,94,59,2],[-258,-302,61,34,1],[256,-318,69,38,1],[-167,-318,94,46,1],[157,-337,104,50,1],[-83,-371,99,58,2],[61,-384,108,62,2],[-21,-394,83,55,2]].map(([x,y,rx,ry,shade],i)=><Crown key={i} x={x} y={y} rx={rx} ry={ry} shade={shade}/>)}
    <g fill="none" stroke="#728559" strokeWidth="2" opacity=".75">
      <path d="M-215-297q-12 31 0 65t-7 46M193-318q13 25 3 56t4 49M-116-323q-13 21-5 45"/>
    </g>
    <LeafSpray x={-214} y={-253} size={.45} angle={160}/><LeafSpray x={195} y={-277} size={.4} angle={175}/>
    <path mask="url(#ancient-wood-mask)" d="M-41-30Q-18-65-25-104M19-64Q36-104 19-123" stroke="#739451" strokeWidth="4" fill="none" opacity=".7"/>
    <g fill="#dfd79c" opacity=".7">{[-232,-164,-89,14,98,187,258].map((x,i)=><circle key={x} cx={x} cy={-326-(i%3)*32} r={1.2+i%2}/>)}</g>
  </g>;
}
