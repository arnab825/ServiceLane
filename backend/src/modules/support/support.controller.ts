import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { type CreateSupportEnquiryInput, createSupportEnquirySchema } from './support.schemas';
import { SupportService } from './support.service';

@ApiTags('Support')
@Controller('support')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Public()
  @Post('enquiries')
  @ApiOperation({ summary: 'Submit a validated customer or workshop support enquiry' })
  createEnquiry(
    @Body(new ZodValidationPipe(createSupportEnquirySchema)) body: CreateSupportEnquiryInput,
  ) {
    return this.support.createEnquiry(body);
  }
}
