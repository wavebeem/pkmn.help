export type ValueOf<T> = T[keyof T];
export type ItemOf<T extends readonly unknown[]> = T[number];
