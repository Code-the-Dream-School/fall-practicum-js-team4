import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ReportFilters } from './ReportFilters';

const renderFilters = () => {
  const onChange = vi.fn();
  render(
    <ReportFilters
      filters={{}}
      onChange={onChange}
      onClear={vi.fn()}
      noun="pets"
      hideSizeAndGender
      showReportType
      showStatus
    />,
  );
  return { user: userEvent.setup(), onChange };
};

describe('ReportFilters', () => {
  it('1. shows separate report type and status filters', () => {
    renderFilters();

    expect(
      screen.getByRole('button', { name: 'Report type: All reports' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Report status: All statuses' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['LOST', 'Lost'],
    ['FOUND', 'Found'],
  ])('2. calls onChange with report type %s', async (type, label) => {
    const { user, onChange } = renderFilters();

    await user.click(
      screen.getByRole('button', { name: 'Report type: All reports' }),
    );
    await user.click(screen.getByRole('option', { name: label }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ type });
  });

  it.each([
    ['ACTIVE', 'Active'],
    ['REUNITED', 'Reunited'],
  ])('3. calls onChange with status %s', async (status, label) => {
    const { user, onChange } = renderFilters();

    await user.click(
      screen.getByRole('button', { name: 'Report status: All statuses' }),
    );
    await user.click(screen.getByRole('option', { name: label }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ status });
  });

  it('4. clears the status when All statuses is selected', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ReportFilters
        filters={{ status: 'REUNITED' }}
        onChange={onChange}
        onClear={vi.fn()}
        noun="pets"
        showStatus
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Report status: Reunited' }),
    );
    await user.click(screen.getByRole('option', { name: 'All statuses' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      status: undefined,
    });
  });

  it('5. clears the report type when All report types is selected', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ReportFilters
        filters={{ type: 'LOST' }}
        onChange={onChange}
        onClear={vi.fn()}
        noun="pets"
        showReportType
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Report type: Lost' }));
    await user.click(screen.getByRole('option', { name: 'All reports' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      type: undefined,
    });
  });

  it('6. hides report type and status filters by default', () => {
    render(
      <ReportFilters
        filters={{}}
        onChange={vi.fn()}
        onClear={vi.fn()}
        noun="pets"
      />,
    );

    expect(
      screen.queryByRole('button', { name: /^Report type:/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Report status:/ }),
    ).not.toBeInTheDocument();
  });
});
