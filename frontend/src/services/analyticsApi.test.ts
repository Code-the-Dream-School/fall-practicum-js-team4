import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { API, server } from '../test/server';
import { mockAnalyticsData } from '../test/analytics';
import { getAnalytics } from './analyticsApi';

describe('analyticsApi', () => {
  it('getAnalytics fetches and returns analytics data successfully', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () => {
        return HttpResponse.json({
          success: true,
          data: mockAnalyticsData,
        });
      }),
    );

    const data = await getAnalytics();
    expect(data).toEqual(mockAnalyticsData);
  });

  it('getAnalytics throws ApiError when server returns an error', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () => {
        return HttpResponse.json(
          {
            success: false,
            code: 'INTERNAL_ERROR',
            message: 'Database query failed',
          },
          { status: 500 },
        );
      }),
    );

    await expect(getAnalytics()).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
      message: 'Database query failed',
    });
  });
});
