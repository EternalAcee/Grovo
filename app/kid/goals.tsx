import {useEffect, useRef} from 'react';
import {motion} from 'framer-motion';
import {Bike, Coins, Gamepad2, GraduationCap, KeyRound, Plane, Smartphone} from 'lucide-react';
export const goals = [
  { label: 'My dream trip', icon: Plane },
  { label: 'My first $1,000', icon: Coins },
  { label: 'College', icon: GraduationCap },
  { label: 'Buy an asset', icon: KeyRound },
  { label: 'A new bike', icon: Bike },
  { label: 'A new phone/game setup', icon: Smartphone, second: Gamepad2 },
];

export function GoalChoices({draft,update}:{draft:{goal:string;otherGoal:string};update:(change:Partial<{goal:string;otherGoal:string}>)=>void}){
  const goalInput=useRef<HTMLInputElement>(null);
  const press = { whileHover: { y: -2 }, whileTap: { scale: 0.98 } };
  useEffect(()=>{ if(draft.goal==='Other') goalInput.current?.focus() },[draft.goal]);
  return <>
  <div className="kp-goals" role="group" aria-label="Saving goal">
    {goals.map(({ icon: Icon, second: Second, label }) => <motion.button {...press} key={label} type="button" aria-pressed={draft.goal === label}
      onClick={() => { update({ goal: label }); }}>
      <span className="kp-goal-icon" aria-hidden="true">
        <Icon size={42} strokeWidth={1.7} />{Second && <Second size={35} strokeWidth={1.7} />}
      </span><span>{label}</span>
    </motion.button>)}
  </div>
  <motion.button {...press} type="button" className="kp-other" aria-pressed={draft.goal === 'Other'}
    onClick={() => { update({ goal: 'Other' }); }}>Other</motion.button>
  {draft.goal === 'Other' && <label className="kp-field kp-custom">Your saving goal
    <input ref={goalInput} value={draft.otherGoal} maxLength={80} onChange={e => { update({ otherGoal: e.target.value }); }} />
  </label>}
  </>
}
