/** `sand` is floor the tide covers (in the palace, a chocolate river). How each of the five places (and Dinner Rush) looks. */
export interface Look { floor: [string, string]; top: string; front: string; edge: string; round: string; wall: string; plant: string; sand: [string, string]; tide: string }
export const LOOKS: readonly Look[] = [
  { floor: ['#fbe9c9', '#f3d9ad'], top: '#c98f57', front: '#96602f', edge: '#7a4a20', round: '#7fc7b2', wall: '#b87b44', plant: '#4caf3f', sand: ['#efcf83', '#d9b05c'], tide: '#2f9fe0' },
  { floor: ['#e3d3c4', '#d6c1ae'], top: '#8a5a3c', front: '#5f3a24', edge: '#4a2b19', round: '#a9cdea', wall: '#754a30', plant: '#dff0fb', sand: ['#efcf83', '#d9b05c'], tide: '#2f9fe0' },
  { floor: ['#fbe3a8', '#f5d78f'], top: '#5fb5b8', front: '#2f7f88', edge: '#1f626a', round: '#46b7dc', wall: '#3f949c', plant: '#3f9b45', sand: ['#efcf83', '#d9b05c'], tide: '#2f9fe0' },
  { floor: ['#57527e', '#4d4872'], top: '#d1573f', front: '#8f2f25', edge: '#6e1f19', round: '#262147', wall: '#a63d2e', plant: '#ffb03b', sand: ['#efcf83', '#d9b05c'], tide: '#2f9fe0' },
  { floor: ['#fdeef4', '#f8dbe8'], top: '#f3a6c4', front: '#c76a92', edge: '#9d4770', round: '#c9a4e8', wall: '#dd86ac', plant: '#ffffff', sand: ['#e9cdb4', '#cfa682'], tide: '#8a4a26' },
  { floor: ['#dfe7f2', '#cdd8e8'], top: '#7c8db0', front: '#4c5c80', edge: '#38476a', round: '#f0a33c', wall: '#64759b', plant: '#e8324a', sand: ['#efcf83', '#d9b05c'], tide: '#2f9fe0' },
];
export const lookOf = (lv: number): Look => LOOKS[lv === 0 ? 5 : Math.floor((lv - 1) / 6)];
