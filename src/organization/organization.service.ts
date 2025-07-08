import { BadRequestException, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import {
  IOrganizationCreateDto,
  IOrganizationEntityFilterDto,
} from './interfaces/organization.dtos.interface';
import { IOrganizationEntity } from './interfaces/organization.entity.interface';
import { OrganizationEntityRepository } from './repositories/organization.repository';
import { UserService } from '@src/user/service/user.service';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { IOrganizationSearchResponse } from './interfaces/organization.response.interface';
import { UserRolesEnum } from '@src/user/enum/user.role.enum';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly organizationRepository: OrganizationEntityRepository,
    private readonly userService: UserService,
  ) {}

  create(dto: IOrganizationCreateDto, entityManager?: EntityManager) {
    dto.address = JSON.stringify(dto.address);
    const organizationEntityInstance = this.organizationRepository.getInstance(
      dto,
      entityManager,
    );

    console.log('organizationEntityInstance', organizationEntityInstance);
    // organizationEntityInstance.createdBy = organizationEntityInstance.updatedBy = currentUser.id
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
    dto: UpdateOrganizationDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    console.log(typeof id);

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

    const [existingOrganizationEntity] =
      await this.organizationRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    const updateEntity: IOrganizationEntity = {
      ...existingOrganizationEntity,
      ...dto,
      updatedOn: new Date(),
    };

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
    const orgEntity: IOrganizationEntity[] =
      await this.organizationRepository.getByFilter(filterDto, entityManager);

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
}
