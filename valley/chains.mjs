// Only successful, in-range attacks enter the chain. Time is in simulation seconds.
export const WINDOW = 2.15;
export const emptyChain = () => ({moves:[], last:-Infinity});
export function pending(chain, time) {
  return time - chain.last <= WINDOW ? chain.moves : [];
}
export const assaultCost = (chain,time) => pending(chain,time).join('/')==='strike'?15:30;
export function chainHit(chain, move, time) {
  const last = pending(chain,time);
  const pattern = [...last,move].slice(-3).join('/');
  const type = pattern==='strike/strike/assault'?'guardbreak':
               pattern==='strike/assault/strike'?'flamearc':null;
  return {
    type,
    next: type ? emptyChain() : {moves:[...last,move].slice(-2), last:time},
    bonus: type==='flamearc'?42:type==='guardbreak'?18:0
  };
}
