import { BadRequestException, Injectable } from '@nestjs/common';
import { UserService } from '@src/user/service/user.service';
import {
  IOrganizationCreateDto,
  IOrganizationEntity,
  IOrganizationEntityFilterDto,
  IOrganizationSearchResponse,
  IOrganizationUpdateDto,
  IUserEntity,
  OrganizationStatusEnum,
  UserRolesEnum,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { organizationFlow } from '../organization.flow';
import { OrganizationEntityRepository } from '../repositories/organization.repository';
import * as bcrypt from 'bcrypt';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly organizationRepository: OrganizationEntityRepository,
    private readonly userService: UserService,
  ) {}

  async create(
    dto: IOrganizationCreateDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    dto.address = JSON.stringify(dto.address);
    const organizationEntityInstance = this.organizationRepository.getInstance(
      dto,
      entityManager,
    );

    if (dto.tempPassword)
      dto.tempPassword = await bcrypt.hash(dto.tempPassword, 10);

    organizationEntityInstance.createdBy =
      organizationEntityInstance.updatedBy = 7;

    // return this.organizationRepository.create(organizationEntityInstance,currentUser,entityManager);
    return this.organizationRepository.create(
      organizationEntityInstance,
      entityManager,
    );
  }

  async updateById(
    id: number,
    currentUser: IUserEntity,
    dto: IOrganizationUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    console.log(typeof id);
    const [existingOrganizationEntity] =
      await this.organizationRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    dto = this.getNextStatusForOrganization(
      dto,
      existingOrganizationEntity,
      currentUser,
    );

    const { action, ...rest } = dto;
    const updateEntity: IOrganizationEntity = {
      ...existingOrganizationEntity,
      ...rest,
      updatedOn: new Date(),
    };
    console.log('updateEntity', updateEntity);

    if (dto.status === OrganizationStatusEnum.APPROVED) {
      updateEntity.tempPassword = null;
    }

    // throw new BadRequestException({ key: 'Error', message: 'Lorem' });
    const updatedEntity = await this.organizationRepository.updateById(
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
    dto: IOrganizationUpdateDto,
    existingOrganizationEntity: IOrganizationEntity,
    currentUser: IUserEntity,
  ): IOrganizationUpdateDto {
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
      organizationFlow[
        existingOrganizationEntity.status as OrganizationStatusEnum
      ].validActions;
    if (!validActionConfig) {
      throw new BadRequestException({
        key: 'action',
        message: `No configuration found for action: ${dto.action}`,
      });
    }

    const nextStatusFromAction = validActionConfig[dto.action];
    if (!nextStatusFromAction) {
      throw new BadRequestException({
        key: 'status',
        message: `Action ${dto.action} is not allowed for current state.`,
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
