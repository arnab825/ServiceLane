import { Module } from '@nestjs/common';
import { GeoController } from './geo.controller';
import { NominatimGeocodingProvider, OsrmRoutingProvider } from './geo.providers';

@Module({
  controllers: [GeoController],
  providers: [NominatimGeocodingProvider, OsrmRoutingProvider],
  exports: [NominatimGeocodingProvider, OsrmRoutingProvider],
})
export class GeoModule {}
