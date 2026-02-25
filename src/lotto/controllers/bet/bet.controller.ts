import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  OnModuleInit,
  ParseBoolPipe,
  ParseEnumPipe,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Request } from 'express';
import { EUserRole, Roles } from 'src/common/constants';
import { SuccessResponseDto, UserEntityDTO } from 'src/common/dtos';
import { ActiveGuard, RolesGuard } from 'src/common/guards';
import { LottoBetService, LottoUserService } from 'src/lotto/services';
import { NewBetsCommand } from './cqrs/commands/impl';
import { TNewBetResponse } from './cqrs/commands/handlers';
import {
  ChosenMiddleVnBetDTO,
  ChosenNorthVnBetDTO,
  ChosenSouthVnBetDTO,
  NewMiddleVnBetsDTO,
  NewNorthVnBetsDTO,
  NewSouthVnBetsDTO,
} from './dtos/to-consume';
import { RmqPubSubService } from 'src/global/rmq/rmq-pubsub.service';
import { BetRmqEventHandler } from './rmq/event-handlers';
import { resultsUpdateDestination } from './rmq/destination-pub-sub';
import {
  ELottoArea,
  EMiddleVnBetOption,
  ENorthVnBetOption,
  ESouthVnBetOption,
  middlePointPrices,
  middleRewardPerPoint,
  northPointPrices,
  northRewardPerPoint,
  southPointPrices,
  southRewardPerPoint,
  TMiddleVnChosenBet,
  TNorthVnChosenBet,
  TSouthVnChosenBet,
  TUserId,
} from 'src/common/types';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  MiddleVnBet,
  NorthVnBet,
  SouthVnBet,
} from 'src/global/custom-type-orm/entities';
import { PaginationResponse } from 'src/global/custom-type-orm/types';

const convertChosenBetNumbersToString = (
  chosenBets:
    | ChosenNorthVnBetDTO[]
    | ChosenMiddleVnBetDTO[]
    | ChosenSouthVnBetDTO[],
): TNorthVnChosenBet[] | TMiddleVnChosenBet[] | TSouthVnChosenBet[] => {
  const isThreNumber = (
    betOption: ENorthVnBetOption | EMiddleVnBetOption | ESouthVnBetOption,
  ) => {
    return (
      ENorthVnBetOption.three_last_special_prize_number === betOption ||
      ENorthVnBetOption.three_first_special_prize_number === betOption ||
      ENorthVnBetOption.three_last_any_prize_number === betOption ||
      EMiddleVnBetOption.three_last_any_prize_number === betOption ||
      EMiddleVnBetOption.three_last_special_prize_number === betOption ||
      EMiddleVnBetOption.three_first_special_prize_number === betOption ||
      EMiddleVnBetOption.three_last_seventh_prize_number === betOption ||
      ESouthVnBetOption.three_last_any_prize_number === betOption ||
      ESouthVnBetOption.three_last_special_prize_number === betOption ||
      ESouthVnBetOption.three_first_special_prize_number === betOption ||
      ESouthVnBetOption.three_last_seventh_prize_number === betOption
    );
  };
  if (chosenBets.length > 0) {
    const firstBet = chosenBets[0];
    if (firstBet.betOption in ENorthVnBetOption) {
      return chosenBets.map((chosenBet) => ({
        ...chosenBet,
        numbers: chosenBet.numbers.map((number: string | number) => {
          const numStr = number.toString();
          return isThreNumber(chosenBet.betOption)
            ? numStr.padStart(3, '0')
            : numStr.padStart(2, '0');
        }),
      })) as TNorthVnChosenBet[];
    }
    if (firstBet.betOption in EMiddleVnBetOption) {
      // Đảm bảo rằng betOption thuộc EMiddleVnBetOption
      return chosenBets.map((chosenBet) => ({
        ...chosenBet,
        numbers: chosenBet.numbers.map((number: string | number) => {
          const numStr = number.toString();
          return isThreNumber(chosenBet.betOption)
            ? numStr.padStart(3, '0')
            : numStr.padStart(2, '0');
        }),
      })) as TMiddleVnChosenBet[];
    }
    if (firstBet.betOption in ESouthVnBetOption) {
      return chosenBets.map((chosenBet) => ({
        ...chosenBet,
        numbers: chosenBet.numbers.map((number: string | number) => {
          const numStr = number.toString();
          return isThreNumber(chosenBet.betOption)
            ? numStr.padStart(3, '0')
            : numStr.padStart(2, '0');
        }),
      })) as TSouthVnChosenBet[];
    }
  }

  throw new Error('Invalid bet option or empty chosenBets array');
};

@Controller('bet')
export class BetController implements OnModuleInit {
  constructor(
    @Inject(RmqPubSubService) private rmqPubSubService: RmqPubSubService,
    @Inject(CommandBus) private commandBus: CommandBus,
    @Inject(LottoBetService) private lottoBetService: LottoBetService,
    @Inject(LottoUserService) private userService: LottoUserService,
    @Inject(BetRmqEventHandler) private betRmqEventHandler: BetRmqEventHandler,
  ) {
    // leave blank
  }

  async getLottoUser(user: UserEntityDTO) {
    let lottoUser = await this.userService.findLottoUser(user.id);
    if (!lottoUser) {
      lottoUser = await this.userService.insertUser(
        user.id,
        user.payment_id,
        user.credit_id,
      );
      if (!lottoUser) throw Error(`insert lotto user failed`);
    }
    return lottoUser;
  }

  @Post('/new-north-bet')
  @Roles(EUserRole.user)
  @UseGuards(RolesGuard, ActiveGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create new north bet' })
  @ApiResponse({
    status: 200,
    description: 'Create new north bet successfully',
    type: NorthVnBet,
    isArray: true,
  })
  async newNorthVnBet(
    @Req() req: Request,
    @Body() newBetsDTO: NewNorthVnBetsDTO,
  ) {
    const { isMainnet, isBonus, fiatType, broadcasters, chosenBets } =
      newBetsDTO;

    if (!isMainnet) throw new BadRequestException("To prevent system abuse lotto only support for mainnet money. Please switch to mainnet to bet")

    const user = req.user as UserEntityDTO;
    if (!user)
      throw new UnauthorizedException('user does not exist in request');
    const lottoUser = await this.getLottoUser(user);
    const newBets = await this.commandBus.execute<
      NewBetsCommand,
      TNewBetResponse
    >(
      new NewBetsCommand(
        lottoUser,
        isMainnet,
        isBonus,
        fiatType,
        broadcasters,
        convertChosenBetNumbersToString(chosenBets),
      ),
    );
    return new SuccessResponseDto(HttpStatus.OK, newBets);
  }

  @Post('/new-middle-bet')
  @Roles(EUserRole.user)
  @UseGuards(RolesGuard, ActiveGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create new middle bet' })
  @ApiResponse({
    status: 200,
    description: 'Create new middle bet successfully',
    type: MiddleVnBet,
    isArray: true,
  })
  async newMiddleVnBet(
    @Req() req: Request,
    @Body() newBetsDTO: NewMiddleVnBetsDTO,
  ) {
    const { isMainnet, isBonus, fiatType, broadcasters, chosenBets } =
      newBetsDTO;

    if (!isMainnet) throw new BadRequestException("To prevent system abuse lotto only support for mainnet money. Please switch to mainnet to bet")

    const user = req.user as UserEntityDTO;
    if (!user)
      throw new UnauthorizedException('user does not exist in request');
    const lottoUser = await this.getLottoUser(user);
    const newBets = await this.commandBus.execute<
      NewBetsCommand,
      TNewBetResponse
    >(
      new NewBetsCommand(
        lottoUser,
        isMainnet,
        isBonus,
        fiatType,
        broadcasters,
        convertChosenBetNumbersToString(chosenBets),
      ),
    );
    return new SuccessResponseDto(HttpStatus.OK, newBets);
  }

  @Post('/new-south-bet')
  @Roles(EUserRole.user)
  @UseGuards(RolesGuard, ActiveGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create new south bet' })
  @ApiResponse({
    status: 200,
    description: 'Create new south bet successfully',
    type: SouthVnBet,
    isArray: true,
  })
  async newSouthVnBet(
    @Req() req: Request,
    @Body() newBetsDTO: NewSouthVnBetsDTO,
  ) {
    const { isMainnet, isBonus, fiatType, broadcasters, chosenBets } =
      newBetsDTO;

    if (!isMainnet) throw new BadRequestException("To prevent system abuse lotto only support for mainnet money. Please switch to mainnet to bet")

    const user = req.user as UserEntityDTO;
    if (!user)
      throw new UnauthorizedException('user does not exist in request');
    const lottoUser = await this.getLottoUser(user);

    const newBets = await this.commandBus.execute<
      NewBetsCommand,
      TNewBetResponse
    >(
      new NewBetsCommand(
        lottoUser,
        isMainnet,
        isBonus,
        fiatType,
        broadcasters,
        convertChosenBetNumbersToString(chosenBets),
      ),
    );
    return new SuccessResponseDto(HttpStatus.OK, newBets);
  }

  @Get('/bets-by-area')
  @Roles(EUserRole.user)
  @UseGuards(RolesGuard, ActiveGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get bets by area' })
  @ApiResponse({
    status: 200,
    description: 'Get bets by area successfully',
    type: PaginationResponse<NorthVnBet | MiddleVnBet | SouthVnBet>,
  })
  async getBetHistory(
    @Req() req: Request,
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('isMainnet', ParseBoolPipe) isMainnet: boolean,
    @Query('lottoArea', new ParseEnumPipe(ELottoArea)) lottoArea: ELottoArea,
    @Query('userId', ParseUUIDPipe) userId: TUserId,
  ) {
    const user = req.user as UserEntityDTO;
    if (!user)
      throw new UnauthorizedException('user does not exist in request');
    if (!userId || user.id != userId)
      throw new UnauthorizedException('user id is invalid');
    const lottoUser = await this.getLottoUser(user);
    if (lottoArea == ELottoArea.north_vn) {
      return new SuccessResponseDto(
        HttpStatus.OK,
        await this.lottoBetService.getNorthBetsByUserId(
          isMainnet,
          lottoUser.id,
          limit,
          typeof page === 'string' ? parseInt(page) : page,
        ),
      );
    } else if (lottoArea == ELottoArea.middle_vn) {
      return new SuccessResponseDto(
        HttpStatus.OK,
        await this.lottoBetService.getMiddleBetsByUserId(
          isMainnet,
          lottoUser.id,
          limit,
          typeof page === 'string' ? parseInt(page) : page,
        ),
      );
    } else if (lottoArea == ELottoArea.south_vn) {
      return new SuccessResponseDto(
        HttpStatus.OK,
        await this.lottoBetService.getSouthBetsByUserId(
          isMainnet,
          lottoUser.id,
          limit,
          typeof page === 'string' ? parseInt(page) : page,
        ),
      );
    } else {
      throw new UnauthorizedException('lotto area is invalid');
    }
  }

  @Get('/get-bet-prices')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get bets prices' })
  @ApiResponse({
    status: 200,
  })
  getBetPrice() {
    return new SuccessResponseDto(HttpStatus.OK, {
      northPointPrices,
      middlePointPrices,
      southPointPrices,
      northRewardPerPoint,
      middleRewardPerPoint,
      southRewardPerPoint,
    });
  }

  async onModuleInit() {
    this.rmqPubSubService.consume(
      resultsUpdateDestination,
      this.betRmqEventHandler.handleResultsUpdated,
    );
  }
}
