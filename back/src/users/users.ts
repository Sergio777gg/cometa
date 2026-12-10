import {
  Body, Controller, ForbiddenException, Get, Injectable, NotFoundException, Param, Patch, UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser, SessionGuard, User } from '../auth/auth';
import { Database } from '../database/database';
import { fieldError, validate } from '../validation';

const roleInput = z.strictObject({
  role: z.enum(['leader', 'member'], 'Selecciona Líder de proyecto o Integrante.'),
});

interface DirectoryUser extends User {
  email: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly db: Database) {}

  async list(actor: User) {
    this.requireAdministrator(actor);
    const { rows } = await this.db.query<DirectoryUser>('SELECT id, name, email, role, tone FROM users ORDER BY name, email');
    return rows;
  }

  async changeRole(actor: User, id: string, role: z.infer<typeof roleInput>['role']) {
    this.requireAdministrator(actor);
    return this.db.transaction(async (client) => {
      const { rows: [account] } = await client.query<DirectoryUser>(
        'SELECT id, name, email, role, tone FROM users WHERE id = $1 FOR UPDATE', [id],
      );
      if (!account) throw new NotFoundException('La cuenta no existe.');
      if (account.role === 'administrator') throw new ForbiddenException('El rol de administración no se puede cambiar desde aquí.');
      if (account.role === role) return account;
      if (role === 'member') {
        const ledProjects = await client.query('SELECT 1 FROM projects WHERE leader_id = $1 LIMIT 1', [id]);
        if (ledProjects.rowCount) {
          fieldError(409, 'role', 'Designa otro líder en sus proyectos antes de cambiarle el rol.');
        }
      }
      await client.query('UPDATE users SET role = $2 WHERE id = $1', [id, role]);
      return { ...account, role };
    });
  }

  private requireAdministrator(actor: User) {
    if (actor.role !== 'administrator') throw new ForbiddenException('Solo administración puede gestionar los roles.');
  }
}

@Controller('users')
@UseGuards(SessionGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(@CurrentUser() actor: User) {
    return this.users.list(actor);
  }

  @Patch(':id/role')
  changeRole(@CurrentUser() actor: User, @Param('id') id: string, @Body() body: unknown) {
    return this.users.changeRole(actor, id, validate(roleInput, body).role);
  }
}
