import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { AdminPermissionGuard, AdminPermissions } from '../../auth/admin-permission.guard';
import { CurrentUser } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { AiOperationsService } from './ai-operations.service';

const decideApprovalSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  note: z.string().trim().min(3).max(500),
});

@ApiTags('Admin AI Operations Centre')
@ApiBearerAuth()
@UseGuards(AdminPermissionGuard)
@Controller('admin/ai')
export class AiOperationsController {
  constructor(private readonly aiOps: AiOperationsService) {}

  @Get('agents')
  @AdminPermissions('VIEW_AI_OPS')
  @ApiOperation({ summary: 'List all 6 internal AI agents and execution counts' })
  listAgents() {
    return this.aiOps.listAgents();
  }

  @Post('agents/:agentId/run')
  @AdminPermissions('VIEW_AI_OPS')
  @ApiOperation({ summary: 'Execute a read-only DB-grounded internal AI agent' })
  runAgent(@CurrentUser() actor: AuthenticatedUser, @Param('agentId') agentId: string) {
    return this.aiOps.runAgent(actor, agentId);
  }

  @Get('executions')
  @AdminPermissions('VIEW_AI_OPS')
  @ApiOperation({ summary: 'List persisted AI agent executions' })
  listExecutions() {
    return this.aiOps.listExecutions();
  }

  @Get('approvals')
  @AdminPermissions('VIEW_AI_OPS')
  @ApiOperation({ summary: 'List AI human approval queue items' })
  listApprovals() {
    return this.aiOps.listApprovals();
  }

  @Post('approvals/:id/decide')
  @AdminPermissions('APPROVE_AI_ACTIONS')
  @ApiOperation({ summary: 'Approve or reject a pending AI recommendation with reason' })
  decideApproval(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(decideApprovalSchema))
    body: z.infer<typeof decideApprovalSchema>,
  ) {
    return this.aiOps.decideApproval(actor, id, body.decision, body.note);
  }
}
