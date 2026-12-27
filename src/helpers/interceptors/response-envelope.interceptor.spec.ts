import { ExecutionContext, CallHandler } from '@nestjs/common';
import { firstValueFrom, of, throwError } from 'rxjs';
import { ResponseEnvelopeInterceptor } from './response-envelope.interceptor';

function makeContext(
  path = '/api/user',
  statusCode = 200,
  type: string = 'http',
): ExecutionContext {
  return {
    getType: () => type,
    switchToHttp: () => ({
      getRequest: () => ({ path }),
      getResponse: () => ({ statusCode }),
    }),
  } as unknown as ExecutionContext;
}

describe('ResponseEnvelopeInterceptor', () => {
  const interceptor = new ResponseEnvelopeInterceptor();

  it('wraps successful responses with data and meta', async () => {
    const handler: CallHandler = { handle: () => of({ id: 2, name: 'Tony' }) };
    const result: any = await firstValueFrom(
      interceptor.intercept(makeContext(), handler) as any,
    );

    expect(result.data).toEqual({ id: 2, name: 'Tony' });
    expect(result.meta.statusCode).toBe(200);
    expect(typeof result.meta.timestamp).toBe('string');
  });

  it('wraps array and null payloads', async () => {
    const arrayResult: any = await firstValueFrom(
      interceptor.intercept(
        makeContext(),
        { handle: () => of([{ id: 1 }]) } as CallHandler,
      ) as any,
    );
    expect(arrayResult.data).toEqual([{ id: 1 }]);

    const nullResult: any = await firstValueFrom(
      interceptor.intercept(
        makeContext(),
        { handle: () => of(null) } as CallHandler,
      ) as any,
    );
    expect(nullResult.data).toBeNull();
  });

  it('does not wrap swagger json or non-http contexts', async () => {
    const raw = { openapi: '3.0.0' };
    const swaggerResult = await firstValueFrom(
      interceptor.intercept(
        makeContext('/api-json'),
        { handle: () => of(raw) } as CallHandler,
      ) as any,
    );
    expect(swaggerResult).toBe(raw);

    const rpcResult = await firstValueFrom(
      interceptor.intercept(
        makeContext('/api/user', 200, 'rpc'),
        { handle: () => of(raw) } as CallHandler,
      ) as any,
    );
    expect(rpcResult).toBe(raw);
  });

  it('passes errors through unwrapped', async () => {
    const error = new Error('Bad request');
    await expect(
      firstValueFrom(
        interceptor.intercept(
          makeContext(),
          { handle: () => throwError(() => error) } as CallHandler,
        ) as any,
      ),
    ).rejects.toThrow('Bad request');
  });
});
