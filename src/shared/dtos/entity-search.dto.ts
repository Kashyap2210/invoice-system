import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { EntityList, OrderByDirection } from 'invoice-system-common';

/**
 * Mirrors IEntityFilterSearchData<EntityList> as a concrete class
 * so that class-validator can deeply validate `entities` and `relations`
 * arrays recursively.
 *
 * Field-level filters (e.g. `id`, `clientId`) inside `include` are
 * intentionally loose — they are dynamic per entity and TypeORM's
 * QueryBuilder will surface invalid field names as runtime errors.
 */
export class EntityFilterSearchDataDto {
  @IsEnum(EntityList)
  name: EntityList;

  @IsOptional()
  @IsObject()
  include?: Record<string, any>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EntityFilterSearchDataDto)
  relations?: EntityFilterSearchDataDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EntityFilterSearchDataDto)
  entities?: EntityFilterSearchDataDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  columnKeys?: string[];

  @IsOptional()
  @IsObject()
  orderBy?: Record<string, OrderByDirection>;

  @IsOptional()
  @IsInt()
  limit?: number;

  @IsOptional()
  greaterThan?: any;

  @IsOptional()
  lessThan?: any;

  @IsOptional()
  ge?: any;

  @IsOptional()
  le?: any;
}

/**
 * Mirrors the top-level IEntityFilterData<T> as a concrete class.
 * Dynamic field filters (e.g. `id: [1,2]`, `clientId: [3]`) are captured
 * loosely because valid keys change per EntityList value.
 */
export class EntityFilterDataDto {
  [key: string]: any;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  columnKeys?: string[];

  @IsOptional()
  @IsObject()
  orderBy?: Record<string, OrderByDirection>;

  @IsOptional()
  @IsInt()
  limit?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EntityFilterSearchDataDto)
  entities?: EntityFilterSearchDataDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EntityFilterSearchDataDto)
  relations?: EntityFilterSearchDataDto[];

  @IsOptional()
  greaterThan?: any;

  @IsOptional()
  lessThan?: any;

  @IsOptional()
  ge?: any;

  @IsOptional()
  le?: any;
}

export class EntitySearchDto {
  @IsEnum(EntityList)
  name: EntityList;

  @IsOptional()
  @ValidateNested()
  @Type(() => EntityFilterDataDto)
  filter?: EntityFilterDataDto;
}
