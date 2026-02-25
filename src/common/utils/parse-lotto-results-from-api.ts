import * as xml2js from 'xml2js';
import {
  extractDateFromLink,
  extractDayMonthFromTitle,
  getErrorMessage,
  newDateFromDayMonth,
} from '.';
import {
  TLottoResult,
  TMiddleAreaDescription,
  TNorthLottoPrizes,
  TSouthAreaDescription,
} from '../types';

export const parseNorthLottoResults = (
  result: string,
): Promise<TLottoResult<TNorthLottoPrizes>[]> => {
  const parser = new xml2js.Parser();

  return new Promise((res, rej) => {
    parser.parseString(result, (err, parsedResult) => {
      if (err) rej(`${getErrorMessage(err)}`);

      const items = parsedResult.rss.channel[0].item;
      const results: TLottoResult<TNorthLottoPrizes>[] = items.map(
        (item: any) => {
          const title = item.title[0] as string;
          const description = item.description[0] as string;
          const link = item.link[0] as string;
          const pubDate = item.pubDate[0] as string;

          const descriptionLines = description.trim().split('\n');
          const descriptionObject: TNorthLottoPrizes = {
            '1': [],
            '2': [],
            '3': [],
            '4': [],
            '5': [],
            '6': [],
            '7': [],
            ĐB: [],
          };
          descriptionLines.forEach((line: string) => {
            const [key, value] = line.split(':').map((part) => part.trim());
            descriptionObject[key] = value ? value.split(' - ') : [];
          });
          return {
            title,
            description: descriptionObject,
            link,
            pubDate,
          };
        },
      );

      res(results);
    });
  });
};

function parseDescription<T>(description: string) {
  const regions = description
    .split('[')
    .map((part) => part.trim())
    .filter((part) => part);
  const result: T = {} as T;

  regions.forEach((region) => {
    const [regionName, data] = region.split(']').map((part) => part.trim());
    const dataEntries = data.split(/\s(?=\d:)/).map((entry) => entry.trim());
    const dataObject: any = {};

    dataEntries.forEach((entry) => {
      const [key, values, lastValue] = entry
        .split(':')
        .map((part) => part.trim());

      if (key === '7') {
        dataObject[key] = [values.slice(0, -1)];
      } else {
        dataObject[key] = values ? values.split(' - ') : [];
      }

      if (lastValue) dataObject['8'] = lastValue ? lastValue.split(' - ') : [];
    });

    result[regionName] = dataObject;
  });

  return result;
}

export const parseMidSouthLottoResults = <
  T extends TSouthAreaDescription | TMiddleAreaDescription,
>(
  result: string,
): Promise<TLottoResult<T>[]> => {
  const parser = new xml2js.Parser();

  return new Promise((res, rej) => {
    parser.parseString(result, (err, parsedResult) => {
      if (err) rej(`${getErrorMessage(err)}`);

      const items = parsedResult.rss.channel[0].item;
      const results: TLottoResult<T>[] = items.map((item: any) => {
        const title = item.title[0] as string;
        const description = item.description[0] as string;
        const link = item.link[0] as string;
        const pubDate = item.pubDate[0] as string;

        const descriptionObject = parseDescription<T>(description);

        return {
          title,
          description: descriptionObject,
          link,
          pubDate,
        };
      });

      res(results);
    });
  });
};

export function sortResultsByTitleDate<T>(
  results: TLottoResult<T>[],
): TLottoResult<T>[] {
  return results.sort((a, b) => {
    const aDate = extractDayMonthFromTitle(a.title);
    const bDate = extractDayMonthFromTitle(b.title);

    const aDateObj = newDateFromDayMonth(aDate.day, aDate.month, 0);
    const bDateObj = newDateFromDayMonth(bDate.day, bDate.month, 0);

    return bDateObj.getTime() - aDateObj.getTime();
  });
}

export function sortResultsByLinkDate<T>(
  results: TLottoResult<T>[],
): TLottoResult<T>[] {
  return results.sort((a, b) => {
    const aDate = extractDateFromLink(a.link);
    const bDate = extractDateFromLink(b.link);

    return bDate.getTime() - aDate.getTime();
  });
}
