/** The garage: twelve pelicans and their bikes. Stars open them and a right answer wins them. */
export type Hat = 'helmet' | 'cap' | 'pirate' | 'crown' | 'wizard' | 'viking' | 'chef' | 'flower' | 'astro' | 'ninja' | 'party' | 'cowboy';
export interface Ride { id: string; name: string; stars: number; frame: string; spring: string; hub: string; scarf: string; hat: Hat; hatColour: string; body: string; trail: string }

export const RIDES: Ride[] = [
  { id: 'sunny', name: 'Sunny', stars: 0, frame: '#ff8a2b', spring: '#38d9ff', hub: '#ff8a2b', scarf: '#ff4757', hat: 'helmet', hatColour: '#1e90ff', body: '#f8fafc', trail: '#ffffff' },
  { id: 'surfer', name: 'Surfer', stars: 8, frame: '#19b5a5', spring: '#ffe14a', hub: '#ffe14a', scarf: '#ffe14a', hat: 'cap', hatColour: '#ff5a8a', body: '#fdf3dc', trail: '#9ff5ff' },
  { id: 'cowboy', name: 'Cowbird', stars: 18, frame: '#a4552a', spring: '#ffd23f', hub: '#ffd23f', scarf: '#d63a3a', hat: 'cowboy', hatColour: '#8a5a2b', body: '#f6ead2', trail: '#ffd9a0' },
  { id: 'flamingo', name: 'Flamingo', stars: 30, frame: '#ff5fa2', spring: '#ffffff', hub: '#ffffff', scarf: '#ffffff', hat: 'flower', hatColour: '#ffe14a', body: '#ff9ec4', trail: '#ffc4dd' },
  { id: 'pirate', name: 'Captain Beak', stars: 42, frame: '#2d3a4f', spring: '#ff4757', hub: '#ffd23f', scarf: '#ff4757', hat: 'pirate', hatColour: '#1c2530', body: '#f8fafc', trail: '#ffd23f' },
  { id: 'viking', name: 'Viking', stars: 55, frame: '#6b7a90', spring: '#ff9d3c', hub: '#d9b26a', scarf: '#3f7fd6', hat: 'viking', hatColour: '#9aa8ba', body: '#efe3cf', trail: '#cfe6ff' },
  { id: 'chef', name: 'Fish Chef', stars: 68, frame: '#e5383b', spring: '#ffffff', hub: '#ffffff', scarf: '#e5383b', hat: 'chef', hatColour: '#ffffff', body: '#fff7ea', trail: '#ffb3b3' },
  { id: 'ninja', name: 'Ninja', stars: 82, frame: '#23262f', spring: '#8dff5a', hub: '#8dff5a', scarf: '#8dff5a', hat: 'ninja', hatColour: '#23262f', body: '#4a5162', trail: '#8dff5a' },
  { id: 'party', name: 'Party Bird', stars: 98, frame: '#8f5bff', spring: '#ff6ea7', hub: '#3ef0d8', scarf: '#ffe14a', hat: 'party', hatColour: '#ff6ea7', body: '#bff3ff', trail: 'rainbow' },
  { id: 'wizard', name: 'Wizard', stars: 115, frame: '#3b2a8c', spring: '#ffd23f', hub: '#b48cff', scarf: '#b48cff', hat: 'wizard', hatColour: '#4b36b0', body: '#ece6ff', trail: '#ffe98a' },
  { id: 'astro', name: 'Astro', stars: 134, frame: '#e8eef7', spring: '#ff8a2b', hub: '#38d9ff', scarf: '#ff8a2b', hat: 'astro', hatColour: '#ffffff', body: '#f8fafc', trail: '#7fe3ff' },
  { id: 'gold', name: 'Golden Pelican', stars: 152, frame: '#ffc933', spring: '#fff3b0', hub: '#fff3b0', scarf: '#b01e4b', hat: 'crown', hatColour: '#ffd23f', body: '#ffe48a', trail: '#ffe14a' },
];
export const rideById = (id: string): Ride => RIDES.find((r) => r.id === id) ?? RIDES[0];
