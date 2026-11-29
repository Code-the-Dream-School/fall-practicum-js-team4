import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { createQueryClient } from '../app/queryClient';
import { mockAnalyticsData, mockEmptyAnalyticsData } from '../test/analytics';
import { API, server } from '../test/server';
import { AnalyticsPage } from './AnalyticsPage';

function renderAnalyticsPage() {
  const client = createQueryClient({
    onSessionExpired: () => {},
    retryDelay: 0,
  });

  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <AnalyticsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AnalyticsPage (KAN-69)', () => {
  it('1. shows loading indicator while fetching analytics', () => {
    server.use(
      http.get(`${API}/api/analytics`, () => new Promise(() => {})),
    );

    renderAnalyticsPage();

    expect(screen.getByRole('status')).toHaveTextContent(
      /loading analytics dashboard/i,
    );
  });

  it('2. renders summary cards with the 4 status counts', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () =>
        HttpResponse.json({
          success: true,
          data: mockAnalyticsData,
        }),
      ),
    );

    renderAnalyticsPage();

    await waitFor(() => {
      expect(screen.getByTestId('count-active-lost')).toHaveTextContent('18');
      expect(screen.getByTestId('count-active-found')).toHaveTextContent('4');
      expect(screen.getByTestId('count-reunited')).toHaveTextContent('12');
      expect(screen.getByTestId('count-closed')).toHaveTextContent('2');
    });
  });

  it('3. renders reunion rate as a percentage when rate is valid', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () =>
        HttpResponse.json({
          success: true,
          data: mockAnalyticsData,
        }),
      ),
    );

    renderAnalyticsPage();

    await waitFor(() => {
      const rateElement = screen.getByTestId('reunion-rate-value');
      expect(rateElement).toHaveTextContent('85.7%');
      expect(screen.getByText(/safely reunited/i)).toBeInTheDocument();
    });
  });

  it('4. renders fallback "Not enough data yet" when rate is null', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () =>
        HttpResponse.json({
          success: true,
          data: mockEmptyAnalyticsData,
        }),
      ),
    );

    renderAnalyticsPage();

    await waitFor(() => {
      const fallback = screen.getByTestId('reunion-rate-fallback');
      expect(fallback).toHaveTextContent('Not enough data yet');
      expect(
        screen.getByText(
          /rate will be calculated once completed reports are recorded/i,
        ),
      ).toBeInTheDocument();
    });
  });

  it('5. renders the bar chart distribution for all status counts', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () =>
        HttpResponse.json({
          success: true,
          data: mockAnalyticsData,
        }),
      ),
    );

    renderAnalyticsPage();

    await waitFor(() => {
      expect(screen.getByTestId('bar-count-activeLost')).toHaveTextContent('18');
      expect(screen.getByTestId('bar-count-activeFound')).toHaveTextContent('4');
      expect(screen.getByTestId('bar-count-reunited')).toHaveTextContent('12');
      expect(screen.getByTestId('bar-count-closed')).toHaveTextContent('2');
    });
  });

  it('6. displays error state when the analytics API fails', async () => {
    server.use(
      http.get(`${API}/api/analytics`, () =>
        HttpResponse.json(
          {
            success: false,
            error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to load' },
          },
          { status: 500 },
        ),
      ),
    );

    renderAnalyticsPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /try again/i }),
      ).toBeInTheDocument();
    });
  });
});
