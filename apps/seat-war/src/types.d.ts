declare module '@dolls' {
  import type { Group, Material, Mesh, Object3D, Vector3 } from 'three';
  export interface Look { skin: string; cloth: () => Material; fat: number; extra(head: Group, body: Group): void }
  export const LOOK: Record<string, Look>;
  export function mat(color: string | Material, opt?: object): Material;
  export const CAT_COATS: { o: string; d: string; eye?: string }[];
  export function makeCat(coat?: { o: string; d: string; eye?: string }): Group & { head: Group; tail: Mesh };
  export function makeDog(n: number): Group & { head: Group; tail: Group };
  export class Person {
    constructor(id: string, x: number, z: number, y?: number);
    root: Group; body: Group; head: Group; fat: number; seed: number; mouth: Mesh;
    eyes: { e: Mesh; p: Mesh; s: number }[];
    arms: { hand: Object3D }[];
    rest(side: number, out: Vector3): Vector3;
    update(dt: number, t: number, o: { look: Vector3; reach?: { to: Vector3; side?: number; both?: boolean; spread?: number }; lean?: number; mood?: number; open?: number; speed?: number; shake?: number; dizzy?: number }): void;
  }
}
declare module '@rounded' {
  import { BoxGeometry } from 'three';
  export class RoundedBoxGeometry extends BoxGeometry { constructor(w: number, h: number, d: number, segments?: number, radius?: number); }
}
