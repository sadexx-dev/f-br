import { Injectable } from '@nestjs/common';
import { PgClientService } from 'src/libs/pg-client';
import { GetDeceasedLocationQueryDto } from 'src/modules/deceased-location/common/dto';

@Injectable()
export class DeceasedLocationService {
  constructor(private readonly pgClientService: PgClientService) {}

  // TODO: V: make correct query and return raw data
  public async getDeceasedLocation(dto: GetDeceasedLocationQueryDto): Promise<void> {
    const result = await this.pgClientService.query('SELECT 1 as test');
    console.log(`getDeceasedLocation, ${dto.originalId}`, result.rows);
  }
}
