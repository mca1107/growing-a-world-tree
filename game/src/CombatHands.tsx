import type { CombatState } from './combat';
function GrippingHand({ mirrored = false }: { mirrored?: boolean }) {
  return <g transform={mirrored ? 'translate(260 40) scale(-1 1)' : undefined}>
    <path d="M103 271 151 271 171 350 195 620H72L97 350Z" fill="#37483a" stroke="#8b8964" strokeWidth="3"/>
    <path d="M105 280h45" stroke="#b5ac80" strokeWidth="3"/>
    <path d="M128 165Q136 160 144 166L149 259 128 270Z" fill="#40352b" stroke="#82745b" strokeWidth="3"/>
    <g fill="#f8dec4" stroke="#815e48" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M103 278 103 252Q87 240 88 219Q88 197 102 186L122 171Q133 163 143 168Q153 172 153 183L155 234Q157 246 148 255L149 278Z"/>
      <path d="M139 182 158 182Q170 184 170 195Q170 204 162 208L140 207Z"/>
      <path d="M139 205 164 207Q176 209 174 220Q173 230 162 231L139 226Z"/>
      <path d="M130 224Q135 221 144 224L161 229Q173 232 169 243Q166 252 155 250L130 244Q120 239 123 232Q125 227 130 224Z"/>
      <path d="M128 244 153 250Q164 253 160 262Q157 270 146 267L126 260Q118 256 120 250Q122 246 128 244Z"/>
      <path d="M99 214Q108 211 114 200L119 187Q125 178 135 181Q143 183 143 193L140 215Q138 226 132 228Q124 228 120 220L117 207"/>
      <path d="M114 199 123 202M120 186l9 2" fill="none"/>
    </g>
    <path d="M105 273h43" fill="none" stroke="#b5ac80" strokeWidth="3"/>

  </g>;
}
export function CombatHands({ phase, guarding, onAttack, onDefend, onCancel }: { phase: CombatState['phase']; guarding: boolean; onAttack: () => void; onDefend: () => void; onCancel: () => void }) {
  return <div className="combat-hands">
    <button className={'combat-hand shield-hand' + (guarding ? ' defense-selected' : '')} disabled={phase !== 'player'} onClick={onDefend} aria-label="낡은 방패로 방어">
      <svg viewBox="0 0 280 350" aria-hidden="true">
        <defs><linearGradient id="shield-wood"><stop stopColor="#302d27"/><stop offset=".5" stopColor="#796349"/><stop offset="1" stopColor="#433d31"/></linearGradient></defs>
        <g transform="rotate(-9 138 220)">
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
        <path d="M119 211 160 45 204 10 209 66 155 222Z" fill="url(#rusty-blade)" stroke="#b6bca5" strokeWidth="3"/>
        <path d="m169 65 9 26-12 22m-23 47 10 12-12 18M192 45l-8 15" stroke="#946744" strokeWidth="5" opacity=".8"/>
        <path d="m111 222 39 10-18 65-30-9Z" fill="#4b352b" stroke="#ad9564" strokeWidth="3"/>
        <path d="m92 204 88 27-7 16-87-27Z" fill="#9a895c" stroke="#c3ad7b" strokeWidth="3"/>
        <GrippingHand mirrored/>
      </svg>
    </button>
  </div>;
}
