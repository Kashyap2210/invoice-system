import { EntityList, OrderByDirection } from 'invoice-system-common';

export const EntitySearchRequestExample = {
  name: EntityList.BILLING,
  filter: {
    relations: [
      { name: EntityList.CLIENT },
      { name: EntityList.BILLING_LINE_ITEM },
    ],
    columnKeys: ['id', 'clientId', 'invoiceNo'],
    orderBy: { id: OrderByDirection.DESC },
    limit: 10,
  },
};

export const EntitySearchResponseExample: Record<string, any[]> = {
  [EntityList.BILLING]: [
    {
      id: 1,
      clientId: 7,
      invoiceNo: 'INV-1',
      organizationId: 1,
    },
  ],
  [EntityList.CLIENT]: [
    {
      id: 7,
      name: 'Acme',
      organizationId: 1,
    },
  ],
  [EntityList.BILLING_LINE_ITEM]: [
    {
      id: 10,
      billId: 1,
      inventoryId: 3,
    },
  ],
};
