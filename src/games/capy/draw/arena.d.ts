interface Arena { grassRadius: number; waterWidth: number }
export function setIsland(id: string): void;
export function drawArenaBase(ctx: CanvasRenderingContext2D, arena: Arena, view: { left: number; right: number; top: number; bottom: number }): void;
export function drawArenaWater(ctx: CanvasRenderingContext2D, arena: Arena, time: number): void;
export function drawArenaShore(ctx: CanvasRenderingContext2D, arena: Arena): void;
