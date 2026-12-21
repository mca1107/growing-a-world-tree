import type { CombatState } from './combat';
function GrippingHand({ mirrored = false }: { mirrored?: boolean }) {
  return <g transform={mirrored ? 'translate(231 101) scale(-.44 .44)' : 'translate(49 61) scale(.44)'}>
    <g strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M83 576L106 416Q80 389 90 350L130 272L235 285L234 451L218 576Z" fill="#f8dec4" stroke="#815e48"/>
      <path d="M96 481L235 501L214 1100H10Z" fill="#37483a" stroke="#8b8964"/>
      <path d="M96 496L233 516" stroke="#b5ac80"/>

      {/* The grip runs behind the fingers and in front of the wrist. */}
      <path d={mirrored ? 'M199 151L247 156L208 446L164 436Z' : 'M211 52L259 57L208 446L164 436Z'} fill="#503a2d" stroke="#95774d"/>
      <path d="M201 186L241 197M197 213L237 224M176 385L210 395M172 412L207 422" stroke="#846347"/>
      {mirrored ? <g transform="rotate(6 221 180)">
        <path d="M180 192V-136L221 -211L262 -136V192Z" fill="url(#rusty-blade)" stroke="#b6bca5" strokeWidth="7"/>
        <path d="M191 -108L210 -83L197 -39M251 32L233 53L249 86M204 117L191 142" fill="none" stroke="#946744" strokeWidth="10" opacity=".8"/>
        <path d="M119 174H323L317 211H125Z" fill="#9a895c" stroke="#c3ad7b" strokeWidth="7"/>
      </g> : <g transform="rotate(6 235 55)">
        <rect x="196" y="36" width="78" height="40" rx="6" fill="#777e70" stroke="#b3b19a"/>
        <circle cx="235" cy="56" r="8" fill="#b3b19a"/>
      </g>}

      <g fill="#f8dec4" stroke="#815e48">
        <path d="M217 436Q265 438 266 416L284 416Q294 409 293 385Q306 380 306 356V316L302 309Q310 301 303 278Q297 255 279 255H258Q247 255 245 264Q223 266 211 281L211 411L222 413"/>
        <path d="M231 315H285Q296 315 302 309M215 352H263Q271 352 275 349M214 380Q217 387 227 387H281Q288 387 293 385M222 413Q231 418 266 416" fill="none"/>
        <path d="M120 424Q101 422 90 390Q83 373 92 345L115 268Q122 240 146 239L199 243Q214 244 219 270L225 299Q229 321 210 321H184V348Q184 359 176 371"/>
        <path d="M184 321Q166 312 166 293" fill="none"/>
      </g>
    </g>
  </g>;
}
export function CombatHands({ phase, guarding, onAttack, onDefend, onCancel }: { phase: CombatState['phase']; guarding: boolean; onAttack: () => void; onDefend: () => void; onCancel: () => void }) {
  return <div className="combat-hands">
    <button className={'combat-hand shield-hand' + (guarding ? ' defense-selected' : '')} disabled={phase !== 'player'} onClick={onDefend} aria-label="낡은 방패로 방어">
      <svg viewBox="0 0 280 350" aria-hidden="true">
        <defs><linearGradient id="shield-wood"><stop stopColor="#302d27"/><stop offset=".5" stopColor="#796349"/><stop offset="1" stopColor="#433d31"/></linearGradient></defs>
        <g transform="rotate(6 138 220)">
        <path d="M24 54Q139 10 255 54L242 207Q226 267 139 310Q54 267 39 207Z" fill="url(#shield-wood)" stroke="#9c9d87" strokeWidth="9"/>
        <path d="M81 43 89 264M139 34v265M199 42 189 264" stroke="#322e25" strokeWidth="3"/>
        <path d="m49 84 178 3M53 184l175 4" stroke="#777e70" strokeWidth="13"/>
        <g fill="#b3b19a">{[62,215].map(x=><g key={x}><circle cx={x} cy="85" r="4"/><circle cx={x} cy="185" r="4"/></g>)}</g>
        <path d="m77 126 24 17m88 66 23 10M112 69l-6 29" stroke="#ad9670" opacity=".4"/>
        </g>
        <GrippingHand/>
      </svg>
    </button>
    <button className={'combat-hand sword-hand' + (phase === 'target' ? ' attack-selected' : '')} disabled={phase !== 'player' && phase !== 'target'} onClick={phase === 'target' ? onCancel : onAttack} aria-pressed={phase === 'target'} aria-label={phase === 'target' ? '공격 취소' : '녹슨 검으로 공격'}>
      <svg viewBox="0 0 280 350" aria-hidden="true">
        <defs><linearGradient id="rusty-blade"><stop stopColor="#6c7774"/><stop offset=".48" stopColor="#d0d3ba"/><stop offset=".52" stopColor="#82938c"/><stop offset="1" stopColor="#46534e"/></linearGradient></defs>
        <GrippingHand mirrored/>
      </svg>
    </button>
  </div>;
}
