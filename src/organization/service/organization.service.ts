import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { BaseService, type IEntityConfig } from '@src/shared/base.service';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { UserService } from '@src/user/service/user.service';
import * as bcrypt from 'bcrypt';
import {
  EntityList,
  EntityType,
  IOrganizationCreateDto,
  IOrganizationEntity,
  IOrganizationEntityFilterDto,
  IOrganizationSearchResponse,
  IUserEntity,
  OrganizationStatusEnum,
  UserRolesEnum,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { IOrganizationProfileUpdateDto } from '../dto/update-organization.dto';
import { organizationFlow } from '../organization.flow';
import { OrganizationEntityRepository } from '../repositories/organization.repository';

const ORGANIZATION_PROFILE_FIELDS = [
  'name',
  'responsiblePersonName',
  'primaryContactNo',
  'secondaryContactNo',
  'email',
  'address',
  'city',
  'zipcode',
  'state',
  'country',
  'accountNumber',
  'ifscCode',
  'gstNumber',
] as const;

@Injectable()
export class OrganizationService extends BaseService<EntityList.ORGANIZATION> {
  private get services() {
    return this.getServicesFromRegistry([EntityList.USER]);
  }

  constructor(
    private readonly organizationRepository: OrganizationEntityRepository,
    // private readonly userService: UserService,
  ) {
    super(EntityList.ORGANIZATION);
  }

  private get userService(): UserService {
    return this.services.get(EntityList.USER) as UserService;
  }

  getEntityConfig(): IEntityConfig<EntityType<EntityList.ORGANIZATION>> {
    return {
      [EntityList.USER]: {
        mappingProperties: ['createdBy', 'updatedBy'],
        searchProperty: 'id',
      },
    };
  }

  getRepository(
    entityManager?: EntityManager,
  ): EntityManagerBaseService<EntityType<EntityList.ORGANIZATION>> {
    return this.organizationRepository;
  }

  async createOrganization(
    dto: IOrganizationCreateDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    dto.address = JSON.stringify(dto.address);
    if (dto.tempPassword)
      dto.tempPassword = await bcrypt.hash(dto.tempPassword, 10);
    const organizationEntityInstance = await this.getInstanceBase(
      { id: 1 } as IUserEntity,
      { ...dto, status: OrganizationStatusEnum.PENDING },
      entityManager,
    );

    organizationEntityInstance.createdBy =
      organizationEntityInstance.updatedBy = 7;

    // return this.organizationRepository.create(organizationEntityInstance,currentUser,entityManager);
    return this.createBase(organizationEntityInstance, entityManager);
  }

  async updateById(
    id: number,
    currentUser: IUserEntity,
    dto: IOrganizationProfileUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    const [existingOrganizationEntity] =
      await this.organizationRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    if (
      currentUser.role !== UserRolesEnum.TOAA &&
      currentUser.organizationId !== id
    ) {
      throw new ForbiddenException({
        key: 'organization',
        message: 'You can only update your own organization.',
      });
    }

    if (dto.action) {
      dto = this.getNextStatusForOrganization(
        dto,
        existingOrganizationEntity,
        currentUser,
      );
    }

    const rest: IOrganizationProfileUpdateDto = { ...dto };
    delete rest.action;
    const updateFields: Record<string, unknown> = {};
    if (dto.action) {
      Object.assign(updateFields, rest);
    } else {
      for (const field of ORGANIZATION_PROFILE_FIELDS) {
        if (rest[field] !== undefined) {
          updateFields[field] = rest[field];
        }
      }
    }

    const updateEntity: IOrganizationEntity = {
      ...existingOrganizationEntity,
      ...updateFields,
      updatedOn: new Date(),
      updatedBy: currentUser.id,
    };

    if (dto.action && updateEntity.status === OrganizationStatusEnum.APPROVED) {
      updateEntity.tempPassword = null;
    }

    // throw new BadRequestException({ key: 'Error', message: 'Lorem' });
    const updatedEntity = await this.updateByIdBase(
      id,
      updateEntity,
      entityManager,
    );

    return updatedEntity;
  }

  async search(
    filterDto: IOrganizationEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationSearchResponse[]> {
    const orgEntity: IOrganizationEntity[] = await this.getByFilter(
      filterDto,
      entityManager,
    );

    const allUsersOfOrgEntities = await this.userService.getUsersByFilter(
      {
        organizationId: orgEntity.map((o) => o.id),
      },
      undefined,
      entityManager,
    );
    const orgIdUserIdMap: Map<number, IUserEntity[]> = new Map();

    for (const user of allUsersOfOrgEntities) {
      if (orgIdUserIdMap.get(user.organizationId)) {
        orgIdUserIdMap.get(user.organizationId)!.push(user);
      } else {
        orgIdUserIdMap.set(user.organizationId, [user]);
      }
    }

    const response: IOrganizationSearchResponse[] = [];
    for (const organization of orgEntity) {
      const usersOfOrganization = orgIdUserIdMap.get(organization.id);
      response.push({
        ...organization,
        users: usersOfOrganization ? usersOfOrganization : [],
      });
    }

    return response;
  }

  getNextStatusForOrganization(
    dto: IOrganizationProfileUpdateDto,
    existingOrganizationEntity: IOrganizationEntity,
    currentUser: IUserEntity,
  ): IOrganizationProfileUpdateDto {
    const action = dto.action;
    if (!action) {
      return dto;
    }

    const propertiesOfDto: string[] = Object.keys(dto);
    if (
      propertiesOfDto &&
      propertiesOfDto.length === 1 &&
      propertiesOfDto[0] === 'action'
    ) {
      if (currentUser.role !== UserRolesEnum.TOAA) {
        throw new BadRequestException({
          key: 'role',
          message: `Only user with role: ${UserRolesEnum.TOAA} can update an organization.`,
        });
      }
    }

    const validActionConfig =
      organizationFlow[existingOrganizationEntity.status].validActions;
    if (!validActionConfig) {
      throw new BadRequestException({
        key: 'action',
        message: `No configuration found for action: ${action}`,
      });
    }

    const nextStatusFromAction = validActionConfig[action];
    if (!nextStatusFromAction) {
      throw new BadRequestException({
        key: 'status',
        message: `Action ${action} is not allowed for current state.`,
      });
    }

    dto.status = nextStatusFromAction.return();
    return dto;
  }

  async getByFilter(
    filterDto: IOrganizationEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity[]> {
    const orgEntity: IOrganizationEntity[] =
      await this.organizationRepository.getByFilter(filterDto, entityManager);
    return orgEntity;
  }
}
