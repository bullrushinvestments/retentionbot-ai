import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CoreFunctionality } from '../CoreFunctionality';
import { ApiService } from '../../services/ApiService'; // Assuming you have an API service
import { AuthContext } from '../../context/AuthContext'; // Assuming you have an Auth context

// Mock the API service
jest.mock('../../services/ApiService');

// Mock the Auth context
const mockAuthContextValue = {
  user: { id: 'test-user-id', name: 'Test User' },
  login: jest.fn(),
  logout: jest.fn(),
};

describe('CoreFunctionality Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );
  });

  it('displays loading state initially', () => {
    (ApiService.getData as jest.Mock).mockResolvedValue([]);
    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('fetches and displays data on mount', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }, { id: '2', name: 'Item 2' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
      expect(screen.getByText(/Item 2/i)).toBeInTheDocument();
    });
  });

  it('displays an error message if data fetching fails', async () => {
    (ApiService.getData as jest.Mock).mockRejectedValue(new Error('Failed to fetch data'));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Error fetching data/i)).toBeInTheDocument();
    });
  });

  it('allows adding a new item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'New Item' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(ApiService.createData).toHaveBeenCalledWith({ name: 'New Item' });
      expect(screen.getByText(/New Item/i)).toBeInTheDocument();
    });
  });

  it('displays an error message if adding a new item fails', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockRejectedValue(new Error('Failed to add item'));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(ApiService.createData).toHaveBeenCalledWith({ name: 'New Item' });
      expect(screen.getByText(/Error adding item/i)).toBeInTheDocument();
    });
  });

  it('allows deleting an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.deleteData as jest.Mock).mockResolvedValue(undefined);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(ApiService.deleteData).toHaveBeenCalledWith('1');
      expect(screen.queryByText(/Item 1/i)).toBeNull();
    });
  });

  it('displays an error message if deleting an item fails', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.deleteData as jest.Mock).mockRejectedValue(new Error('Failed to delete item'));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(ApiService.deleteData).toHaveBeenCalledWith('1');
      expect(screen.getByText(/Error deleting item/i)).toBeInTheDocument();
    });
  });

  it('updates the item list after adding or deleting an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'New Item' });
    (ApiService.deleteData as jest.Mock).mockResolvedValue(undefined);
    (ApiService.getData as jest.Mock).mockImplementation(() => Promise.resolve([{id: '1', name: 'Item 1'}, {id: '2', name: 'New Item'}]));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/New Item/i)).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: /Delete/i, hidden: false });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(ApiService.deleteData).toHaveBeenCalledWith('1');
    });
  });

  it('clears the input field after adding an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'New Item' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(inputElement.value).toBe('');
    });
  });

  it('handles empty input when adding an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: /Add Item/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(ApiService.createData).not.toHaveBeenCalled();
    });
  });

  it('renders with accessible labels and roles', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Add Item/i })).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Enter item name/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Delete/i })).toBeInTheDocument();
    });
  });

  it('displays a message when there are no items', async () => {
    (ApiService.getData as jest.Mock).mockResolvedValue([]);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/No items found/i)).toBeInTheDocument();
    });
  });

  it('handles adding an item with special characters', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'Item with !@#$%^&*()' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'Item with !@#$%^&*()');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/Item with !@#$%^&*()/i)).toBeInTheDocument();
    });
  });

  it('handles adding an item with unicode characters', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: '你好世界' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, '你好世界');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/你好世界/i)).toBeInTheDocument();
    });
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CoreFunctionality } from '../CoreFunctionality';
import { ApiService } from '../../services/ApiService'; // Assuming you have an API service
import { AuthContext } from '../../context/AuthContext'; // Assuming you have an Auth context

// Mock the API service
jest.mock('../../services/ApiService');

// Mock the Auth context
const mockAuthContextValue = {
  user: { id: 'test-user-id', name: 'Test User' },
  login: jest.fn(),
  logout: jest.fn(),
};

describe('CoreFunctionality Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );
  });

  it('displays loading state initially', () => {
    (ApiService.getData as jest.Mock).mockResolvedValue([]);
    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('fetches and displays data on mount', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }, { id: '2', name: 'Item 2' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
      expect(screen.getByText(/Item 2/i)).toBeInTheDocument();
    });
  });

  it('displays an error message if data fetching fails', async () => {
    (ApiService.getData as jest.Mock).mockRejectedValue(new Error('Failed to fetch data'));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Error fetching data/i)).toBeInTheDocument();
    });
  });

  it('allows adding a new item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'New Item' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(ApiService.createData).toHaveBeenCalledWith({ name: 'New Item' });
      expect(screen.getByText(/New Item/i)).toBeInTheDocument();
    });
  });

  it('displays an error message if adding a new item fails', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockRejectedValue(new Error('Failed to add item'));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(ApiService.createData).toHaveBeenCalledWith({ name: 'New Item' });
      expect(screen.getByText(/Error adding item/i)).toBeInTheDocument();
    });
  });

  it('allows deleting an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.deleteData as jest.Mock).mockResolvedValue(undefined);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(ApiService.deleteData).toHaveBeenCalledWith('1');
      expect(screen.queryByText(/Item 1/i)).toBeNull();
    });
  });

  it('displays an error message if deleting an item fails', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.deleteData as jest.Mock).mockRejectedValue(new Error('Failed to delete item'));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(ApiService.deleteData).toHaveBeenCalledWith('1');
      expect(screen.getByText(/Error deleting item/i)).toBeInTheDocument();
    });
  });

  it('updates the item list after adding or deleting an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'New Item' });
    (ApiService.deleteData as jest.Mock).mockResolvedValue(undefined);
    (ApiService.getData as jest.Mock).mockImplementation(() => Promise.resolve([{id: '1', name: 'Item 1'}, {id: '2', name: 'New Item'}]));

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/New Item/i)).toBeInTheDocument();
    });

    const deleteButton = screen.getByRole('button', { name: /Delete/i, hidden: false });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(ApiService.deleteData).toHaveBeenCalledWith('1');
    });
  });

  it('clears the input field after adding an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'New Item' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'New Item');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(inputElement.value).toBe('');
    });
  });

  it('handles empty input when adding an item', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: /Add Item/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(ApiService.createData).not.toHaveBeenCalled();
    });
  });

  it('renders with accessible labels and roles', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Add Item/i })).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Enter item name/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Delete/i })).toBeInTheDocument();
    });
  });

  it('displays a message when there are no items', async () => {
    (ApiService.getData as jest.Mock).mockResolvedValue([]);

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/No items found/i)).toBeInTheDocument();
    });
  });

  it('handles adding an item with special characters', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: 'Item with !@#$%^&*()' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, 'Item with !@#$%^&*()');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/Item with !@#$%^&*()/i)).toBeInTheDocument();
    });
  });

  it('handles adding an item with unicode characters', async () => {
    const mockData = [{ id: '1', name: 'Item 1' }];
    (ApiService.getData as jest.Mock).mockResolvedValue(mockData);
    (ApiService.createData as jest.Mock).mockResolvedValue({ id: '2', name: '你好世界' });

    render(
      <AuthContext.Provider value={mockAuthContextValue}>
        <CoreFunctionality />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Item 1/i)).toBeInTheDocument();
    });

    const inputElement = screen.getByPlaceholderText(/Enter item name/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    userEvent.type(inputElement, '你好世界');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/你好世界/i)).toBeInTheDocument();
    });
  });
});