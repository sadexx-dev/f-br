import { Controller, UseGuards, Get, Query } from '@nestjs/common';
import { JwtFullAccessGuard } from 'src/libs/guards/common/guards';
import { RouteSchema } from '@nestjs/platform-fastify';
import { DeceasedLocationService } from 'src/modules/deceased-location/services';
import { GetDeceasedLocationQueryDto } from 'src/modules/deceased-location/common/dto';

@Controller('deceased-location')
export class DeceasedLocationController {
  constructor(private readonly deceasedLocationService: DeceasedLocationService) {}

  @UseGuards(JwtFullAccessGuard)
  @RouteSchema({ querystring: GetDeceasedLocationQueryDto.schema })
  @Get(':id')
  async getDeceasedLocation(@Query() dto: GetDeceasedLocationQueryDto): Promise<void> {
    return this.deceasedLocationService.getDeceasedLocation(dto);
  }
}
