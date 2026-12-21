import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Public } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../../prisma/prisma.service';
import { NominatimGeocodingProvider } from './geo.providers';
import { haversineDistanceKm } from './geo.types';

const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(200).default(25),
});

const geocodeQuerySchema = z.object({
  q: z.string().trim().min(2).max(120),
});

@ApiTags('Geospatial & Maps')
@Controller('geo')
export class GeoController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geocoder: NominatimGeocodingProvider,
  ) {}

  @Public()
  @Get('geocode')
  @ApiOperation({ summary: 'Geocode a location query using the configured open-source provider' })
  async geocode(
    @Query(new ZodValidationPipe(geocodeQuerySchema)) query: z.infer<typeof geocodeQuerySchema>,
  ) {
    return this.geocoder.geocode(query.q);
  }

  @Public()
  @Get('nearby')
  @ApiOperation({ summary: 'Discover active workshop branches within a radius (km)' })
  async nearby(
    @Query(new ZodValidationPipe(nearbyQuerySchema)) query: z.infer<typeof nearbyQuerySchema>,
  ) {
    const branches = await this.prisma.workshopBranch.findMany({
      where: {
        isActive: true,
        latitude: { not: null },
        longitude: { not: null },
      },
      include: {
        workshop: { select: { id: true, name: true, slug: true, status: true } },
      },
    });

    return branches
      .map((branch) => {
        const lat = Number(branch.latitude);
        const lng = Number(branch.longitude);
        const distanceKm = haversineDistanceKm({ lat: query.lat, lng: query.lng }, { lat, lng });
        return {
          branchId: branch.id,
          workshopId: branch.workshopId,
          workshopName: branch.workshop.name,
          workshopSlug: branch.workshop.slug,
          area: branch.area,
          city: branch.city,
          lat,
          lng,
          distanceKm,
        };
      })
      .filter((item) => item.distanceKm <= query.radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }
}
