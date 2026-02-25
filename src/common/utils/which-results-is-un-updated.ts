import { LottoSession } from 'src/global/custom-type-orm/entities';

export const isNorthResultsUnUpdated = (session: LottoSession): boolean => {
    const northResults = session.north_vn_results;
    return northResults.some(
        (result) =>
            result.first_prizes === null ||
            result.second_prizes === null ||
            result.third_prizes === null ||
            result.fourth_prizes === null ||
            result.fifth_prizes === null ||
            result.sixth_prizes === null ||
            result.seventh_prizes === null,
    );
};

export const isMiddleResultsUnUpdated = (session: LottoSession): boolean => {
    const middleResults = session.middle_vn_results;
    return middleResults.some(
        (result) =>
            result.first_prizes === null ||
            result.second_prizes === null ||
            result.third_prizes === null ||
            result.fourth_prizes === null ||
            result.fifth_prizes === null ||
            result.sixth_prizes === null ||
            result.seventh_prizes === null ||
            result.eighth_prizes === null,
    );
};

export const isSouthResultsUnUpdated = (session: LottoSession): boolean => {
    const southResults = session.south_vn_results;
    return southResults.some(
        (result) =>
            result.first_prizes === null ||
            result.second_prizes === null ||
            result.third_prizes === null ||
            result.fourth_prizes === null ||
            result.fifth_prizes === null ||
            result.sixth_prizes === null ||
            result.seventh_prizes === null,
    );
};