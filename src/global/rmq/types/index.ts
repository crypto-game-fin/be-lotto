import { ConsumeMessage } from 'amqplib';
import { TExchangeName } from 'src/common/constants';

export type TPubSubDestination = {
  exchange: TExchangeName;
  routerKey: string;
};

export type TRPCDestination = string;
export type TWorkQDestination = string;

export type TRmqRpcResponse<TDataToResponse> = {
  status: boolean;
  message?: string;
  data?: TDataToResponse;
};

export type THandleRmqMsgRpc<TDataToResponse> = (
  msg: ConsumeMessage,
) => Promise<TRmqRpcResponse<TDataToResponse>>;

export type THandleRmqMsgRespRpc<TDataToResponse> = (
  msg: ConsumeMessage,
) => Promise<TDataToResponse>;

export type THandleRmqMsgPubSub = (msg: ConsumeMessage) => Promise<void>;

export type THandleRmqWorkQueueMsg = (msg: ConsumeMessage) => Promise<void>;
