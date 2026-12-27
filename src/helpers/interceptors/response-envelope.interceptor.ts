import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

export interface IApiMeta {
  statusCode: number;
  timestamp: string;
}

export interface IApiResponse<T> {
  data: T;
  meta: IApiMeta;
}

/**
 * Wraps every successful HTTP response in `{ data, meta }`.
 * Errors are handled by Nest's exception filters and are intentionally left
 * unwrapped so clients can detect non-OK status codes and read `message`.
 */
@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<IApiResponse<unknown>> | Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const request = context.switchToHttp().getRequest<{ path?: string }>();
    // Swagger's own document endpoint must keep returning a raw OpenAPI object.
    if (request?.path?.endsWith('/api-json')) return next.handle();

    const response = context.switchToHttp().getResponse<{
      statusCode: number;
    }>();

    return next.handle().pipe(
      map((data) => ({
        data: data ?? null,
        meta: {
          statusCode: response.statusCode,
          timestamp: new Date().toISOString(),
        },
      })),
    );
  }
}
