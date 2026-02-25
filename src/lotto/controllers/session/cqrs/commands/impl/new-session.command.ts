import { ICommand } from '@nestjs/cqrs';

export class NewSessionCommand implements ICommand {
  constructor(public readonly dateRelease: { day: number, month: number }) { }
}
