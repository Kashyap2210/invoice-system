import { OrganizationActionEnum } from './enums/organization.action.enum';
import { OrganizationStatusEnum } from './enums/organization.status.enum';

export type IOrganizationFlow = {
  [K in OrganizationStatusEnum]: {
    validActions: {
      [E in OrganizationActionEnum]?: {
        return: () => OrganizationStatusEnum;
      };
    };
  };
};

export const organizationFlow: IOrganizationFlow = {
  [OrganizationStatusEnum.PENDING]: {
    validActions: {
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
      [OrganizationActionEnum.PENDING]: {
        return: () => OrganizationStatusEnum.PENDING,
      },
    },
  },
  [OrganizationStatusEnum.APPROVED]: {
    validActions: {
      [OrganizationActionEnum.SUSPEND]: {
        return: () => OrganizationStatusEnum.SUSPENDED,
      },
      [OrganizationActionEnum.DELETE]: {
        return: () => OrganizationStatusEnum.DELETED,
      },
    },
  },
  [OrganizationStatusEnum.SUSPENDED]: {
    validActions: {
      [OrganizationActionEnum.APPROVE]: {
        return: () => OrganizationStatusEnum.APPROVED,
      },
      [OrganizationActionEnum.DELETE]: {
        return: () => OrganizationStatusEnum.DELETED,
      },
    },
  },
  [OrganizationStatusEnum.REJECTED]: {
    validActions: {},
  },
  [OrganizationStatusEnum.DELETED]: {
    validActions: {},
  },
};
