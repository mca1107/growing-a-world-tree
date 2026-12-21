import { GrownTree } from './GrownTree';
import type { TreeStage } from './treeState';
export function WorldTree({ stage }: { stage: TreeStage }) {
  if (stage === '새싹') return <>    <g className="sanctuary-sprout">
      <ellipse pointerEvents="none" cx="720" cy="674" rx="21" ry="4" fill="#243b27" opacity=".8" />
      <g className="sprout-sway">
      <path d="M718 673q-1-22 3-45t0-40" fill="none" stroke="#213f2c" strokeWidth="8" opacity=".15" />
      <path d="M720 671q-3-22 2-43t0-37" fill="none" stroke="url(#sprout-stem)" strokeWidth="5" strokeLinecap="round" />
      <path d="M722 617c-17-3-38-11-43-38 25-3 45 10 43 38Z" fill="url(#leaf-lower)" stroke="#a6bf76" strokeWidth=".7" />
      <path d="M722 607c-6-23 12-42 43-43-2 27-18 43-43 43Z" fill="url(#leaf-upper)" stroke="#c6d991" strokeWidth=".7" />
      <path d="M721 614q-14-20-36-30M724 603q18-20 35-33" fill="none" stroke="#e2eabd" strokeOpacity=".65" strokeWidth="1" />
      <g fill="none" stroke="#d3e5a2" strokeWidth=".6" opacity=".5"><path d="m712 603-14 0m8-8-2-9m28 9 15-1m-6-8 2-11m-42 20-10-2m61-13 9 0" /></g>
      <path d="M725 585q14-13 31-16" fill="none" stroke="#f0edbc" strokeWidth=".7" opacity=".6" />
      <ellipse cx="700" cy="589" rx="1.5" ry="2" fill="#eff5d5" opacity=".85" />
      <ellipse cx="746" cy="579" rx="1.2" ry="1.8" fill="#eff5d5" opacity=".7" />
      </g>
      <path d="m712 676 5-4m8 3 5 1" stroke="#9b9868" fill="none" strokeWidth="1" />
    </g>
    <g pointerEvents="none" className="sprout-lights" fill="#d8e8aa" opacity=".7"><circle cx="686" cy="617" r="1.4" /><circle cx="752" cy="634" r="1.2" /><circle cx="726" cy="546" r="1" /><circle cx="780" cy="589" r="1" /></g>
</>;
  const seed = stage === '씨앗';
  const sapling = stage === '묘목';
  return <>
    <defs>
      <linearGradient id="world-bark" gradientUnits="userSpaceOnUse" x1="-80" y1="0" x2="100" y2="0"><stop stopColor="#3f4930"/><stop offset=".35" stopColor="#7c6946"/><stop offset=".55" stopColor="#a18b59"/><stop offset=".75" stopColor="#736140"/><stop offset="1" stopColor="#454e33"/></linearGradient>
      <linearGradient id="seed-soil" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#756440"/><stop offset=".65" stopColor="#655b3d"/><stop offset="1" stopColor="#655b3d" stopOpacity="0"/></linearGradient>
    </defs>
    <g className="sanctuary-sprout">
      <ellipse pointerEvents="none" cx="720" cy="675" rx={seed ? 32 : sapling ? 25 : stage === '거목' ? 116 : 65} ry={seed ? 7 : stage === '거목' ? 25 : 10} fill="#243b27" opacity={seed ? .15 : .5}/>
      {seed ? <g>
        <path d="M685 674Q693 660 709 662Q724 652 739 665Q752 666 756 675Q720 684 685 674Z" fill="url(#seed-soil)"/>
        <path d="m702 671 8-3m13 5 11-4m-17-6 5 1" fill="none" stroke="#b4a373" strokeWidth="1.5"/>
      </g> : <g className={sapling ? 'sprout-sway' : 'world-tree-still'}>
        <GrownTree stage={stage as Exclude<TreeStage, '씨앗' | '새싹'>}/>
      </g>}
    </g>
    <g pointerEvents="none" className="sprout-lights" fill="#e1eeb1" opacity=".8">
      {[0,1,2,3,4,5].map(i=><circle key={i} cx={720 + Math.sin(i*2.4)*(seed?46:sapling?85:stage==='거목'?210:145)} cy={seed?655-i%3*12:650-(i%4)*(sapling?50:stage==='거목'?105:75)} r={i%2?1.4:2}/>) }
    </g>
  </>;
}
