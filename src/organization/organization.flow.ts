import { OrganizationActionEnum } from './enums/organization.action.enum';
import { OrganizationStatusEnum } from './enums/organization.status.enum';

export type IOrganizationFlow = {
  [K in OrganizationActionEnum]: {
    return: () => OrganizationStatusEnum;
  };
};

export const organizationFlow = {
  [OrganizationActionEnum.PENDING]: {
    return: () => OrganizationStatusEnum.PENDING,
  },
  [OrganizationActionEnum.APPROVE]: {
    return: () => OrganizationStatusEnum.APPROVED,
  },
  [OrganizationActionEnum.REJECT]: {
    return: () => OrganizationStatusEnum.REJECTED,
  },
  [OrganizationActionEnum.SUSPEND]: {
    return: () => OrganizationStatusEnum.SUSPENDED,
  },
  [OrganizationActionEnum.DELETE]: {
    return: () => OrganizationStatusEnum.DELETED,
  },
};
