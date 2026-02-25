import { RedisClientType } from 'redis';
import { TRedisKeys } from '../types';
import * as dotenv from 'dotenv';
dotenv.config();

type RedisDataType =
  | 'hash'
  | 'string'
  | 'list'
  | 'set'
  | 'HASH'
  | 'STRING'
  | 'LIST'
  | 'SET';

type TCheckedKey = {
  key: TRedisKeys;
  isExist: boolean;
  isTypeValid: boolean;
};

const isKeyExist = async (
  redisClient: RedisClientType,
  keys: TRedisKeys | TRedisKeys[],
): Promise<boolean> => {
  const checkKeyExist = await redisClient.exists(keys);
  return checkKeyExist > 0;
};

const isKeyTypeValid = async (
  redisClient: RedisClientType,
  keys: TRedisKeys,
  expectType: RedisDataType,
): Promise<boolean> => {
  const type = await redisClient.type(keys);
  return type == expectType.toLowerCase();
};

const isKeyPass = (
  checkedKey: TCheckedKey,
  checkExist: boolean,
  checkTypeValid: boolean,
) => {
  if (checkExist && !checkedKey.isExist) return false;
  if (checkTypeValid && !checkedKey.isTypeValid) return false;
  return true;
};

// validKeyType || (invalidKeyType && notExist) => execute else error
export const ValidateKeyPassIfNotExist = (redisDataType: RedisDataType) => {
  return function <T extends { client: RedisClientType }>(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const key: TRedisKeys = `${process.env.REDIS_KEY_NAME_BASE}.${args[0]}`;
      const instance = this as T;
      const actualKeyType = await instance.client.type(key);
      const isKeyTypeValid = actualKeyType == redisDataType.toLowerCase();
      if (!isKeyTypeValid) {
        const isKeyExist = await instance.client.exists(key);
        if (!isKeyExist) return await originalMethod.apply(this, args);
      } else {
        return await originalMethod.apply(this, args);
      }
      console.error(
        `redis key ${key} is invalid for ${redisDataType} | execute in ${propertyKey}`,
      );
    };
  };
};

/**
 * validate 1 key
 * if key exist past
 * if key type valid pass
 * if key exist and key type valid pass
 */
export const ValidateKey = (
  redisDataType: RedisDataType,
  condition: { checkExist: boolean; checkTypeValid: boolean },
) => {
  return function <T extends { client: RedisClientType }>(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const key: TRedisKeys = `${process.env.REDIS_KEY_NAME_BASE}.${args[0]}`;
      const instance = this as T;
      const isExist = condition.checkExist
        ? await isKeyExist(instance.client, key)
        : undefined;
      const isTypeValid = condition.checkTypeValid
        ? await isKeyTypeValid(instance.client, key, redisDataType)
        : undefined;

      const checkedKey: TCheckedKey = {
        key,
        isExist,
        isTypeValid,
      };

      const isPass = isKeyPass(
        checkedKey,
        condition.checkExist,
        condition.checkTypeValid,
      );

      if (isPass) {
        return originalMethod.apply(this, args);
      } else {
        return null;
      }
    };
  };
};

/**
 * validate nhieu key
 * if tat ca key exist past
 * if tat ca key valid past
 * if tat ca key exist and tat ca key valid pass
 */
export const ValidateKeys = (
  redisDataType: RedisDataType,
  condition: { checkExist: boolean; checkTypeValid: boolean },
) => {
  return function <T extends { client: RedisClientType }>(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const keys: TRedisKeys[] = args[0];
      const checkedKeys: TCheckedKey[] = [];
      const instance = this as T;

      for (let i = 0; i < keys.length; i++) {
        const isExist = condition.checkExist
          ? await isKeyExist(
              instance.client,
              `${process.env.REDIS_KEY_NAME_BASE}.${keys[i]}`,
            )
          : undefined;
        const isTypeValid = condition.checkTypeValid
          ? await isKeyTypeValid(
              instance.client,
              `${process.env.REDIS_KEY_NAME_BASE}.${keys[i]}`,
              redisDataType,
            )
          : undefined;
        checkedKeys.push({
          key: `${process.env.REDIS_KEY_NAME_BASE}.${keys[i]}`,
          isExist,
          isTypeValid,
        });
      }

      const shouldPass = checkedKeys.every((key: TCheckedKey) => {
        return isKeyPass(key, condition.checkExist, condition.checkTypeValid);
      });

      if (shouldPass) {
        return await originalMethod.apply(this, args);
      } else {
        return null;
      }
    };
  };
};

export const CheckRedisStatus = () => {
  return function <T extends { client: RedisClientType }>(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const instance = this as T;
      if (instance.client.isOpen && instance.client.isReady) {
        return await originalMethod.apply(this, args);
      } else {
        console.error(
          `Redis server is not available: isOpen: ${instance.client.isOpen}, isReady: ${instance.client.isReady}`,
        );
      }
    };
  };
};
