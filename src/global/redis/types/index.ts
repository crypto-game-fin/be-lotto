// common
export type TRedisKeys = string | Buffer;
export type TRedisBase = string | number | Buffer;

// hash
export type HSETObject = Record<string | number, TRedisBase>;
export type HSETMap = Map<TRedisBase, TRedisBase>;
export type HSETTuples = Array<[TRedisBase, TRedisBase]> | Array<TRedisBase>;
