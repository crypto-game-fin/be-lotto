import { ConfigService } from '@nestjs/config';
import {
  RedisClientType,
  SetOptions,
  commandOptions,
  createClient,
} from 'redis';
import {
  HSETMap,
  HSETObject,
  HSETTuples,
  TRedisBase,
  TRedisKeys,
} from './types';
import {
  CheckRedisStatus,
  ValidateKey,
  ValidateKeyPassIfNotExist,
  ValidateKeys,
} from './decorators';
import { bufferToData, dataToBuffer } from 'src/common/utils';

export abstract class RedisBase {
  public client: RedisClientType;
  public isAvailable: boolean;
  private reconnectCount: number = 0;
  private keyNameBase: string;

  constructor(protected configService: ConfigService) {
    this.keyNameBase = configService.get<string>('redis.keyNameBase');
    const redisHost = this.configService.get<string>('redis.host');
    const redisPort = this.configService.get<string>('redis.port');
    const redisPass = this.configService.get<string>('redis.password');
    this.client = createClient({
      name: 'db0',
      url: `redis://${redisHost}:${redisPort}`,
      password: redisPass,
    });
    this.client.on('connect', () => {
      this.isAvailable = this.client.isOpen && this.client.isReady;
      console.log(`Redis is open on ${redisHost}:${redisPort}`);
    });
    this.client.on('ready', () => {
      this.isAvailable = this.client.isOpen && this.client.isReady;
      console.log(`Redis is ready on ${redisHost}:${redisPort}`);
    });
    this.client.on('reconnecting', async () => {
      this.reconnectCount += 1;
      if (this.reconnectCount % 10 === 0)
        console.log(`Redis reconnect count: ${this.reconnectCount}`);
      this.isAvailable = this.client.isOpen && this.client.isReady;
    });
    this.client.on('error', (err) => {
      console.error(`Redis cause Error, ${err.message}`);
      this.isAvailable = this.client.isOpen && this.client.isReady;
    });
    this.client.on('end', () => {
      console.log(`Redis is end on ${redisHost}:${redisPort}`);
      this.isAvailable = this.client.isOpen && this.client.isReady;
    });
  }

  protected async init() {
    await this.client.connect();
  }

  async isKeyExist(key: TRedisKeys): Promise<number> {
    return this.client.exists(`${this.keyNameBase}.${key}`);
  }

  async getKeyType(key: TRedisKeys): Promise<string> {
    return this.client.type(`${this.keyNameBase}.${key}`);
  }

  async delKey(key: TRedisKeys): Promise<number> {
    return this.client.del(`${this.keyNameBase}.${key}`);
  }
  @CheckRedisStatus()
  @ValidateKeyPassIfNotExist('STRING')
  async sSet(
    key: TRedisKeys,
    value: TRedisBase,
    options?: SetOptions,
  ): Promise<string> {
    return this.client.set(`${this.keyNameBase}.${key}`, value, options);
  }

  @CheckRedisStatus()
  @ValidateKey('STRING', { checkExist: false, checkTypeValid: true })
  async sGet<T extends TRedisBase>(key: TRedisKeys): Promise<TRedisBase> {
    return this.client.get(`${this.keyNameBase}.${key}`) as Promise<T>;
  }

  async isHashFieldExist(key: TRedisKeys, field: TRedisKeys): Promise<boolean> {
    return this.client.hExists(`${this.keyNameBase}.${key}`, field);
  }

  @CheckRedisStatus()
  async hExists(key: TRedisKeys, field: TRedisKeys): Promise<boolean> {
    return this.client.hExists(`${this.keyNameBase}.${key}`, field);
  }

  @CheckRedisStatus()
  @ValidateKeyPassIfNotExist('HASH')
  async hSet<T extends TRedisBase>(
    key: TRedisKeys,
    field: TRedisBase,
    value: T,
  ): Promise<number> {
    return this.client.hSet(
      `${this.keyNameBase}.${key}`,
      field,
      dataToBuffer(value),
    );
  }
  @CheckRedisStatus()
  @ValidateKeyPassIfNotExist('HASH')
  async hmSet(
    key: TRedisKeys,
    newMap: HSETObject | HSETMap | HSETTuples,
  ): Promise<number> {
    if (
      (newMap instanceof Map && newMap.size === 0) ||
      (Array.isArray(newMap) && newMap.length === 0) ||
      (!Array.isArray(newMap) &&
        !(newMap instanceof Map) &&
        typeof newMap === 'object' &&
        Object.keys(newMap).length === 0)
    )
      return 0;
    return await this.client.hSet(`${this.keyNameBase}.${key}`, newMap);
  }
  @CheckRedisStatus()
  @ValidateKey('HASH', { checkExist: false, checkTypeValid: true })
  async hGet<T>(key: TRedisKeys, field: TRedisKeys) {
    const data = await this.client.hGet(
      commandOptions({ returnBuffers: true }),
      `${this.keyNameBase}.${key}`,
      field,
    );
    return data ? (bufferToData(data) as T) : data;
  }

  @CheckRedisStatus()
  @ValidateKey('HASH', { checkExist: false, checkTypeValid: true })
  async hGetAll<T extends { [x: string]: string | number }>(key: TRedisKeys) {
    const data = await this.client.hGetAll(`${this.keyNameBase}.${key}`);
    return data as T;
  }

  @CheckRedisStatus()
  @ValidateKey('HASH', { checkExist: false, checkTypeValid: true })
  async hDel(
    key: TRedisKeys,
    fields: TRedisKeys | TRedisKeys[],
  ): Promise<number> {
    return this.client.hDel(`${this.keyNameBase}.${key}`, fields);
  }
  @CheckRedisStatus()
  @ValidateKeyPassIfNotExist('LIST')
  async lPush(
    key: TRedisKeys,
    value: TRedisKeys | TRedisKeys[],
  ): Promise<number> {
    return this.client.lPush(`${this.keyNameBase}.${key}`, value);
  }

  @CheckRedisStatus()
  @ValidateKeyPassIfNotExist('LIST')
  async rPush(
    key: TRedisKeys,
    value: TRedisKeys | TRedisKeys[],
  ): Promise<number> {
    return this.client.rPush(`${this.keyNameBase}.${key}`, value);
  }

  @CheckRedisStatus()
  @ValidateKey('LIST', { checkExist: false, checkTypeValid: true })
  async lPop<T extends TRedisKeys>(
    key: TRedisKeys,
  ): Promise<TRedisKeys | null> {
    return this.client.lPop(`${this.keyNameBase}.${key}`) as Promise<T>;
  }

  @CheckRedisStatus()
  @ValidateKey('LIST', { checkExist: false, checkTypeValid: true })
  async rPop<T extends TRedisKeys>(
    key: TRedisKeys,
  ): Promise<TRedisKeys | null> {
    return this.client.rPop(`${this.keyNameBase}.${key}`) as Promise<T>;
  }

  @CheckRedisStatus()
  @ValidateKey('LIST', { checkExist: false, checkTypeValid: true })
  async lLen(key: TRedisKeys) {
    return this.client.lLen(`${this.keyNameBase}.${key}`);
  }

  @CheckRedisStatus()
  @ValidateKey('LIST', { checkExist: false, checkTypeValid: true })
  async lRange<T extends TRedisBase>(
    key: TRedisKeys,
    firstIndex: number,
    lastIndex: number,
  ): Promise<TRedisBase[]> {
    const list = await this.client.lRange(
      `${this.keyNameBase}.${key}`,
      firstIndex,
      lastIndex,
    );
    const data = list && list?.length > 0 ? list : [];
    return data as T[];
  }

  @CheckRedisStatus()
  @ValidateKey('LIST', { checkExist: false, checkTypeValid: true })
  async getList<T extends TRedisBase>(key: TRedisKeys): Promise<TRedisBase[]> {
    const list = await this.lRange(`${this.keyNameBase}.${key}`, 0, -1);
    const data = list && list?.length > 0 ? list : [];
    return data as T[];
  }

  @CheckRedisStatus()
  @ValidateKeyPassIfNotExist('SET')
  async sAdd(
    key: TRedisKeys,
    members: TRedisKeys | TRedisKeys[],
  ): Promise<number> {
    return this.client.sAdd(`${this.keyNameBase}.${key}`, members);
  }

  @CheckRedisStatus()
  @ValidateKey('SET', { checkExist: false, checkTypeValid: true })
  async sRem(
    key: TRedisKeys,
    members: TRedisKeys | TRedisKeys[],
  ): Promise<number> {
    return this.client.sRem(`${this.keyNameBase}.${key}`, members);
  }
  @CheckRedisStatus()
  @ValidateKey('SET', { checkExist: false, checkTypeValid: true })
  async sIsMember(key: TRedisKeys, member: TRedisKeys): Promise<boolean> {
    return this.client.sIsMember(`${this.keyNameBase}.${key}`, member);
  }
  @CheckRedisStatus()
  @ValidateKeys('SET', { checkExist: false, checkTypeValid: true })
  async sInter(keys: TRedisKeys[]): Promise<TRedisKeys[]> {
    const keysWithBaseName = keys.map((key) => {
      return `${this.keyNameBase}.${key}`;
    });
    return this.client.sInter(keysWithBaseName);
  }
  @CheckRedisStatus()
  @ValidateKey('SET', { checkExist: false, checkTypeValid: true })
  async sCard(key: string): Promise<number> {
    return this.client.sCard(`${this.keyNameBase}.${key}`);
  }
}
