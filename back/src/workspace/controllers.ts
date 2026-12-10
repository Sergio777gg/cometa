import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CurrentUser, SessionGuard, User } from '../auth/auth';
import { Database } from '../database/database';
import { validate } from '../validation';
import { memberInput, projectInput, statusInput, taskFilters, taskInput } from './inputs';
import { ProjectsService } from './projects';
import { TasksService } from './tasks';

@Controller('workspace')
@UseGuards(SessionGuard)
export class WorkspaceController {
  constructor(
    private readonly db: Database,
    private readonly projects: ProjectsService,
    private readonly tasks: TasksService,
  ) {}

  @Get()
  get(@CurrentUser() currentUser: User) {
    return this.db.transaction(async (client) => {
      const { rows: users } = await client.query<User>('SELECT id, name, role, tone FROM users ORDER BY name, id');
      const projects = await this.projects.list(currentUser, client);
      const tasks = await this.tasks.list(currentUser, {}, client);
      return { currentUser, users, projects, tasks };
    }, true);
  }
}

@Controller('projects')
@UseGuards(SessionGuard)
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.projects.list(user);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: unknown) {
    return this.projects.create(user, validate(projectInput, body));
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id') id: string) {
    return this.projects.get(user, id);
  }

  @Put(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    return this.projects.update(user, id, validate(projectInput, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.projects.remove(user, id);
  }

  @Get(':id/members')
  members(@CurrentUser() user: User, @Param('id') id: string) {
    return this.projects.members(user, id);
  }

  @Post(':id/members')
  addMember(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    return this.projects.changeMember(user, id, null, validate(memberInput, body).userId);
  }

  @Put(':id/members/:userId')
  replaceMember(@CurrentUser() user: User, @Param('id') id: string, @Param('userId') userId: string, @Body() body: unknown) {
    return this.projects.changeMember(user, id, userId, validate(memberInput, body).userId);
  }

  @Delete(':id/members/:userId')
  @HttpCode(204)
  removeMember(@CurrentUser() user: User, @Param('id') id: string, @Param('userId') userId: string) {
    return this.projects.changeMember(user, id, userId, null);
  }
}

@Controller('tasks')
@UseGuards(SessionGuard)
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  list(@CurrentUser() user: User, @Query() query: unknown) {
    return this.tasks.list(user, validate(taskFilters, query));
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: unknown) {
    return this.tasks.create(user, validate(taskInput, body));
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id') id: string) {
    return this.tasks.get(user, id);
  }

  @Put(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    return this.tasks.update(user, id, validate(taskInput, body));
  }

  @Patch(':id/status')
  status(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    return this.tasks.updateStatus(user, id, validate(statusInput, body).status);
  }

  @Get(':id/history')
  history(@CurrentUser() user: User, @Param('id') id: string) {
    return this.tasks.history(user, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.tasks.remove(user, id);
  }
}
