const BASE = process.env.NEXT_PUBLIC_BASE ?? "";

/** The address of a file in public/, also when the store is served from a folder such as /DiDixCZAR. */
export const asset = (path: string) => `${BASE}${path}`;

export type Shot = "front" | "angle" | "back" | "detail" | `spin-${string}`;
export const shot = (id: string, name: Shot) => asset(`/products/${id}/${name}.webp`);
