import { Test, TestingModule } from '@nestjs/testing';
import { CustomHttpService } from './custom-http.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { httpMethods } from './types';
import {
  parseMidSouthLottoResults,
  parseNorthLottoResults,
} from 'src/common/utils';

describe('CustomHttpService', () => {
  let service: CustomHttpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        HttpModule.registerAsync({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => ({
            timeout: configService.get<number>('httpTimeout'),
            maxRedirects: configService.get<number>('httpMaxRedirects'),
          }),
          inject: [ConfigService],
        }),
      ],
      providers: [CustomHttpService],
    }).compile();

    service = module.get<CustomHttpService>(CustomHttpService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  it('retreiveDataFromApi', async () => {
    const northResults: string = await service.retreiveDataFromApi(
      httpMethods.get,
      'https://xskt.com.vn/rss-feed/mien-bac-xsmb.rss',
    );
    const middleResults: string = await service.retreiveDataFromApi(
      httpMethods.get,
      'https://xskt.com.vn/rss-feed/mien-trung-xsmt.rss',
    );
    const southResults: string = await service.retreiveDataFromApi(
      httpMethods.get,
      'https://xskt.com.vn/rss-feed/mien-nam-xsmn.rss',
    );
    console.log(await parseNorthLottoResults(northResults));
    console.log(await parseMidSouthLottoResults(middleResults));
    console.log(await parseMidSouthLottoResults(southResults));
  });
  // it('sendHttpPromise', async () => {
  //   const resp = await service.sendHttpPromise(
  //     httpMethods.get,
  //     'https://xskt.com.vn/rss-feed/mien-bac-xsmb.rss',
  //   );
  //   console.log(resp.data);
  // });
});
