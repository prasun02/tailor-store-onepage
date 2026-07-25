import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CustomerStep } from './NewOrderPage';

function CustomerHarness() {
  const [customerDraft, setCustomerDraft] = useState({
    name: '',
    phone: '',
    alternativePhone: '',
    email: '',
    address: '',
    notes: '',
  });

  return (
    <CustomerStep
      search=""
      setSearch={vi.fn()}
      selectedCustomer={null}
      searchResults={[]}
      isSearching={false}
      customerDraft={customerDraft}
      setCustomerDraft={setCustomerDraft}
      duplicateCustomer={null}
      errors={{}}
      onSelectCustomer={vi.fn()}
      onClearSelected={vi.fn()}
    />
  );
}

describe('CustomerStep', () => {
  it('keeps customer intake compact and free of order/payment fields', async () => {
    const user = userEvent.setup();
    render(<CustomerHarness />);

    expect(screen.getByPlaceholderText(/search existing customer by mobile, name, or customer code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/customer name/i)).toHaveAttribute('placeholder', 'Enter customer full name');
    expect(screen.getByLabelText(/^mobile number/i)).toHaveAttribute('placeholder', '01XXXXXXXXX');
    expect(screen.getByLabelText(/alternative mobile number/i)).toHaveAttribute('placeholder', '01XXXXXXXXX');
    expect(screen.getByLabelText(/email address/i)).toHaveAttribute('placeholder', 'customer@example.com');
    expect(screen.getByLabelText(/^address$/i)).toHaveAttribute('placeholder', 'House, road, area');

    await user.type(screen.getByLabelText(/customer name/i), 'Nila Akter');
    expect(screen.getByDisplayValue('Nila Akter')).toBeInTheDocument();

    expect(screen.queryByLabelText(/notes/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/quantity/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/unit price/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/delivery date/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/assigned worker/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/stepper|next category|customer notes/i)).not.toBeInTheDocument();
  });
});

