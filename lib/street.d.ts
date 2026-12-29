type Place = { x: number; door: number; w: number; top: number; alive(near: number, t: number, x: number): void }
export const Street: {
  W: number; BASE: number; GY: number; INK: string
  places: Record<string, Place>
  time(t: number): { col: string[]; tint: [string, string, number]; amount: number; light: number }
  tc(colour: string, x: number): string
  mix(a: string, b: string, t: number): string
  bake(ctx: CanvasRenderingContext2D, x0: number, x1: number, scale: number, top: number): void
  use(ctx: CanvasRenderingContext2D): void
  setHour(t: number | null): void
}
