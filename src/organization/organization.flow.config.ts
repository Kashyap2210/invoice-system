import { OrganizationActionEnum } from './enums/organization.action.enum';
import { OrganizationStatusEnum } from './enums/organization.status.enum';

export type IOrganizationFlowConfig = {
  [K in OrganizationActionEnum]: {
    return: () => OrganizationStatusEnum;
  };
};

export const organizationFlow: IOrganizationFlowConfig = {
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
