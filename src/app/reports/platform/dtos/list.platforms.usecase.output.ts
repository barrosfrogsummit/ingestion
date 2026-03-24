import { Platform } from 'src/domain/entities/platform.entity';

export default class ListPlatformUseCaseOutput {
  public platforms: Platform[];

  constructor(data: Partial<ListPlatformUseCaseOutput>) {
    Object.assign(this, data);
  }
}
