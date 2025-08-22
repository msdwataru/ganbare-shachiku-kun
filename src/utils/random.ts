export const rand = (min: number, max: number) => Math.random() * (max - min) + min;
export const randi = (min: number, max: number) => Math.floor(rand(min, max + 1));
export const choice = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
