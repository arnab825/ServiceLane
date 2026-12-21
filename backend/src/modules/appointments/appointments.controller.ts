import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, Public, Roles } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import {
  type AvailabilityQuery,
  availabilityQuerySchema,
  type CancelAppointmentInput,
  cancelAppointmentSchema,
  type CreateAppointmentInput,
  createAppointmentSchema,
  type RescheduleAppointmentInput,
  rescheduleAppointmentSchema,
} from './appointments.schemas';
import { AppointmentsService } from './appointments.service';

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Public()
  @Get('availability')
  @ApiOperation({ summary: 'Check server-calculated slot availability for a workshop branch' })
  availability(
    @Query(new ZodValidationPipe(availabilityQuerySchema)) query: AvailabilityQuery,
  ) {
    return this.appointmentsService.getAvailability(query);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Get('mine')
  @ApiOperation({ summary: 'List authenticated customer bookings & history' })
  listMine(@CurrentUser() user: AuthenticatedUser) {
    return this.appointmentsService.listMine(user);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Post()
  @ApiOperation({ summary: 'Book an appointment transactionally (double-booking safe)' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createAppointmentSchema)) body: CreateAppointmentInput,
  ) {
    return this.appointmentsService.create(user, body);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Patch(':id/reschedule')
  @ApiOperation({ summary: 'Reschedule a customer-owned appointment' })
  reschedule(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(rescheduleAppointmentSchema)) body: RescheduleAppointmentInput,
  ) {
    return this.appointmentsService.reschedule(user, id, body);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a customer-owned appointment' })
  cancel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(cancelAppointmentSchema)) body: CancelAppointmentInput,
  ) {
    return this.appointmentsService.cancel(user, id, body);
  }
}
