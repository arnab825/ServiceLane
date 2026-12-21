import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AuditService } from '../../audit/audit.service';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateSupportEnquiryInput } from './support.schemas';

function generateSupportReference(): string {
  const token = randomBytes(3).toString('hex').toUpperCase();
  return `SL-SUP-${token}`;
}

@Injectable()
export class SupportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async createEnquiry(input: CreateSupportEnquiryInput) {
    const referenceCode = generateSupportReference();

    const enquiry = await this.prisma.supportEnquiry.create({
      data: {
        referenceCode,
        name: input.name,
        email: input.email,
        userType: input.userType,
        category: input.category,
        subject: input.subject,
        description: input.description,
        bookingRef: input.bookingRef || null,
        attachmentName: input.attachment?.name ?? null,
        attachmentMime: input.attachment?.mimeType ?? null,
        attachmentSize: input.attachment?.sizeBytes ?? null,
      },
      select: {
        id: true,
        referenceCode: true,
        status: true,
        createdAt: true,
      },
    });

    await this.audit
      .record({
        actorId: null,
        workshopId: null,
        action: 'SUPPORT_ENQUIRY_CREATED',
        entityType: 'SupportEnquiry',
        entityId: enquiry.id,
        metadata: {
          referenceCode: enquiry.referenceCode,
          userType: input.userType,
          category: input.category,
        },
      })
      .catch(() => {
        // Non-blocking audit logging
      });

    return enquiry;
  }
}
