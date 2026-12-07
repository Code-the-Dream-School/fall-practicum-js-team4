import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../app/queryClient';
import { API, pagedReportList, server, testReports } from '../test/server';
import type { PublicReport } from '../types/reports';
import { HomePage } from './HomePage';

vi.mock('../features/reports/components/ReportsMap', () => ({
  ReportsMap: () => null,
}));

function renderHome(reports: PublicReport[] = []) {
  const requests = vi.fn();

  server.use(
    http.get(`${API}/api/reports`, ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams);
      requests(params);

      if (reports.length > 0) {
        return pagedReportList(reports, request);
      }

      return HttpResponse.json({
        success: true,
        data: {
          reports: [],
          total: 0,
          page: 1,
          limit: 20,
          totalPages: 0,
        },
      });
    }),
  );

  const client = createQueryClient({
    onSessionExpired: () => {},
    retryDelay: 0,
  });

  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return { user: userEvent.setup(), requests };
}

describe('HomePage filters', () => {
  it('1. requests active and reunited reports by default', async () => {
    const { requests } = renderHome();

    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({
          includeReunited: 'true',
          days: '7',
          page: '1',
        }),
      );
    });

    expect(requests.mock.lastCall?.[0]).not.toHaveProperty('status');
  });

  it.each([
    ['ACTIVE', 'Active'],
    ['REUNITED', 'Reunited'],
  ])('2. requests only the selected status %s', async (status, label) => {
    const { user, requests } = renderHome();

    await screen.findByText('No recent reports yet.');
    await user.click(
      screen.getByRole('button', { name: 'Report status: All statuses' }),
    );
    await user.click(screen.getByRole('option', { name: label }));
    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({ status }),
      );
    });

    expect(requests.mock.lastCall?.[0]).not.toHaveProperty('includeReunited');
  });

  it('3. combines report type and status filters', async () => {
    const { user, requests } = renderHome();

    await screen.findByText('No recent reports yet.');
    await user.click(
      screen.getByRole('button', { name: 'Report type: All reports' }),
    );
    await user.click(screen.getByRole('option', { name: 'Lost' }));
    await user.click(
      screen.getByRole('button', { name: 'Report status: All statuses' }),
    );
    await user.click(screen.getByRole('option', { name: 'Reunited' }));
    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({
          type: 'LOST',
          status: 'REUNITED',
        }),
      );
    });
  });

  it('4. includes both statuses again when All statuses is selected', async () => {
    const { user, requests } = renderHome();

    await screen.findByText('No recent reports yet.');

    await user.click(
      screen.getByRole('button', { name: 'Report status: All statuses' }),
    );
    await user.click(screen.getByRole('option', { name: 'Reunited' }));

    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'REUNITED' }),
      );
    });
    await user.click(
      screen.getByRole('button', { name: 'Report status: Reunited' }),
    );
    await user.click(screen.getByRole('option', { name: 'All statuses' }));
    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({ includeReunited: 'true' }),
      );
    });

    expect(requests.mock.lastCall?.[0]).not.toHaveProperty('status');
  });

  it('5. preserves report type and status when changing pages', async () => {
    const reports: PublicReport[] = Array.from({ length: 45 }, (_, i) => ({
      ...testReports[0],
      petReportId: 100 + i,
      petName: `Pet ${i + 1}`,
      status: 'REUNITED',
    }));

    const { user, requests } = renderHome(reports);

    await screen.findByRole('button', { name: 'Next page' });

    await user.click(
      screen.getByRole('button', { name: 'Report type: All reports' }),
    );
    await user.click(screen.getByRole('option', { name: 'Lost' }));

    await user.click(
      screen.getByRole('button', { name: 'Report status: All statuses' }),
    );
    await user.click(screen.getByRole('option', { name: 'Reunited' }));

    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({
          type: 'LOST',
          status: 'REUNITED',
          page: '1',
        }),
      );
    });

    const nextPage = screen.getByRole('button', { name: 'Next page' });

    await waitFor(() => expect(nextPage).toBeEnabled());
    await user.click(nextPage);

    await waitFor(() => {
      expect(requests).toHaveBeenLastCalledWith(
        expect.objectContaining({
          type: 'LOST',
          status: 'REUNITED',
          page: '2',
        }),
      );
    });
  });
});
