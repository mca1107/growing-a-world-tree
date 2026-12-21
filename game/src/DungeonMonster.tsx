import type { CSSProperties } from 'react';
import type { MonsterKind } from './dungeonState';

export function DungeonMonster({ kind, index, attacking = false, onAttackEnd }: { kind: MonsterKind; index: number; attacking?: boolean; onAttackEnd?: () => void }) {
  return <g className={'dungeon-monster monster-' + kind + (attacking ? ' monster-attacking' : '')} onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'monster-attack-clock') onAttackEnd?.(); }} style={{ '--monster-delay': `${index * -.63}s` } as CSSProperties}>
    <ellipse cy="2" rx={kind === 'bat' ? 38 : 54} ry="11" fill="#101413" opacity={kind === 'bat' ? .25 : .45}/>
    {kind === 'slime' && <g className="slime-breathe">
      <path d="M-58-9C-64-28-45-39-40-58C-34-92-9-109 14-95C35-83 32-58 48-42C68-21 63-5 42-2Q0 8-43-1Q-53-2-58-9Z" fill="#76cce2" stroke="#b3e6ee" strokeWidth="2"/>
      <path d="M-54-17Q-29-1 4-8T54-20Q54 0 24 1L-32 0Q-49-1-54-17" fill="#388ba8" opacity=".65"/>
      <path d="M-31-58Q-23-82-7-85" fill="none" stroke="#e4fcf7" strokeWidth="8" strokeLinecap="round" opacity=".65"/>
      <ellipse cx="-12" cy="-37" rx="4" ry="7" fill="#173f50"/><ellipse cx="19" cy="-37" rx="4" ry="7" fill="#173f50"/>
      <circle cx="35" cy="-20" r="3" fill="#d8fbff" opacity=".6"/>
    </g>}
    {kind === 'skeleton' && <g strokeLinecap="round" strokeLinejoin="round">
      <g fill="none" stroke="#d3cfb5" strokeWidth="8">
        <path className="skeleton-leg-left" d="M-12-61L-21-32-17-5"/>
        <path className="skeleton-leg-right" d="M12-61L23-32 19-5"/>
        <path d="M-17-5l-13 3M19-5l14 3"/>
      </g>
      <g className="skeleton-breathe">
        <path d="M-18-69Q0-61 18-69L12-56 0-60-12-56Z" fill="#c4c0a6" stroke="#eee7cb" strokeWidth="2"/>
        <path d="M0-115V-68M-22-112L-35-87-30-63" fill="none" stroke="#dbd5b9" strokeWidth="7"/>
        <g fill="none" stroke="#c9c5ae" strokeWidth="5">
          <path d="M-22-112Q0-122 22-112M-20-104Q0-91 20-104M-17-94Q0-81 17-94M-13-84Q0-74 13-84"/>
        </g>
        <path d="M-19-145Q-21-165 0-167Q21-165 19-145L14-132H-14Z" fill="#e1dcc1" stroke="#a49f89" strokeWidth="2"/>
        <path d="M-12-132v8h24v-8M-6-131v7M0-131v7M6-131v7" fill="#d9d1b7" stroke="#8e8978" strokeWidth="2"/>
        <path d="M-14-148l11 2-2 9-9-3Zm17 2 11-2v8l-9 3ZM0-140l-4 7h8Z" fill="#303432"/>
        <path d="M5-164l-4 6 5 5" fill="none" stroke="#9d9783" strokeWidth="1.5"/>
        <g className="skeleton-sword-arm"><path d="M22-112L37-91" fill="none" stroke="#dbd5b9" strokeWidth="7"/><g className="skeleton-forearm"><path d="M37-91L53-104" fill="none" stroke="#dbd5b9" strokeWidth="7"/><g className="skeleton-wrist"><g transform="translate(54 -105) rotate(18)">
          <path d="M-5-10-5-64 0-78 5-64 5-10Z" fill="#b7c7c6" stroke="#6b8184" strokeWidth="2"/>
          <path d="M0-70v59" stroke="#e4eeea" strokeWidth="1.5"/>
          <path d="M-12-10h24M0-8V9" stroke="#a59366" strokeWidth="5"/>
          <circle cy="11" r="4" fill="#b6a276"/>
        </g>
        <path d="M49-105l9 3" stroke="#eee2c6" strokeWidth="6"/></g></g></g><path d="M-34-66l8 2" stroke="#eee2c6" strokeWidth="6"/>
      </g>
    </g>}
    {kind === 'bat' && <g className="bat-float">
      <g transform="translate(0 -110)">
        <g className="bat-wing-left">
          <path d="M-10 3Q-39-39-84-49L-76-17Q-60-29-49-4Q-33-17-23 13L-10 18Z" fill="#684487" stroke="#a27cb5" strokeWidth="2"/>
          <path d="M-12 7-84-49M-49-4-61-29M-23 13-38-14" fill="none" stroke="#b18ac5" strokeWidth="1.5"/>
        </g>
        <g className="bat-wing-right">
          <path d="M10 3Q39-39 84-49L76-17Q60-29 49-4Q33-17 23 13L10 18Z" fill="#684487" stroke="#a27cb5" strokeWidth="2"/>
          <path d="M12 7 84-49M49-4 61-29M23 13 38-14" fill="none" stroke="#b18ac5" strokeWidth="1.5"/>
        </g>
        <path d="M-15-13-22-38-5-25Q0-28 5-25L22-38 15-13Q26 13 10 27L0 34-10 27Q-26 13-15-13Z" fill="#493258" stroke="#9672a6" strokeWidth="2"/>
        <path d="m-17-30 3 15 7-7m24-8-3 15-7-7" fill="#9e6289"/>
        <path d="m-13-8 10 4-3 5-7-3m26-6-10 4 3 5 7-3" fill="#ed4e59"/>
        <defs><clipPath id={'bat-mouth-' + index}><path d="M-13 5Q0 2 13 5L8 26 0 30-8 26Z"/></clipPath></defs><g clipPath={'url(#bat-mouth-' + index + ')'}><g className="bat-bite"><ellipse cy="14" rx="10" ry="7" fill="#241827"/><path d="M-9 8Q0 15 9 8L6 21 2 12-2 12-6 21Z" fill="#f1e8cf"/></g></g>
      </g>
    </g>}
  </g>;
}
