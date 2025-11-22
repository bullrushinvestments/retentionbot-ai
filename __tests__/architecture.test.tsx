import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DesignArchitecture } from '../components/DesignArchitecture'; // Adjust the import path as needed
import { useDesignArchitectureData } from '../hooks/useDesignArchitectureData'; // Adjust the import path as needed
import { DesignArchitectureService } from '../services/DesignArchitectureService'; // Adjust the import path as needed
import '@testing-library/jest-dom';

jest.mock('../hooks/useDesignArchitectureData');
jest.mock('../services/DesignArchitectureService');

describe('DesignArchitecture Component', () => {
  const mockData = {
    architectureData: {
      title: 'Sample Architecture',
      description: 'This is a sample architecture description.',
      components: [
        { id: '1', name: 'Component A', type: 'Database' },
        { id: '2', name: 'Component B', type: 'API' },
      ],
    },
    isLoading: false,
    error: null,
  };

  const mockError = new Error('Failed to fetch architecture data');

  beforeEach(() => {
    jest.clearAllMocks();
    (useDesignArchitectureData as jest.Mock).mockReturnValue(mockData);
  });

  it('renders the component with architecture data', () => {
    render(<DesignArchitecture />);
    expect(screen.getByText('Sample Architecture')).toBeInTheDocument();
    expect(screen.getByText('This is a sample architecture description.')).toBeInTheDocument();
    expect(screen.getByText('Component A')).toBeInTheDocument();
    expect(screen.getByText('Component B')).toBeInTheDocument();
  });

  it('renders loading state', () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      isLoading: true,
    });
    render(<DesignArchitecture />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders error state', () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      error: mockError,
    });
    render(<DesignArchitecture />);
    expect(screen.getByText('Error: Failed to fetch architecture data')).toBeInTheDocument();
  });

  it('handles retry button click after an error', async () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      error: mockError,
      retry: jest.fn(),
    });
    render(<DesignArchitecture />);
    const retryButton = screen.getByRole('button', { name: 'Retry' });
    fireEvent.click(retryButton);
    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.retry).toHaveBeenCalled();
    });
  });

  it('renders empty state when no architecture data is available', () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      architectureData: null,
      isLoading: false,
      error: null,
    });
    render(<DesignArchitecture />);
    expect(screen.getByText('No architecture data available.')).toBeInTheDocument();
  });

  it('simulates adding a new component', async () => {
    const mockAddComponent = jest.fn().mockResolvedValue({ id: '3', name: 'New Component', type: 'Service' });
    (DesignArchitectureService.addComponent as jest.Mock).mockImplementation(mockAddComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const nameInput = screen.getByLabelText('Name');
    const typeInput = screen.getByLabelText('Type');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    fireEvent.change(nameInput, { target: { value: 'New Component' } });
    fireEvent.change(typeInput, { target: { value: 'Service' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockAddComponent).toHaveBeenCalledWith({ name: 'New Component', type: 'Service' });
    });

    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.refreshData).toHaveBeenCalled();
    });

  });

  it('simulates deleting a component', async () => {
    const mockDeleteComponent = jest.fn().mockResolvedValue(undefined);
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockDeleteComponent).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.refreshData).toHaveBeenCalled();
    });
  });

  it('handles errors when adding a component', async () => {
    const mockAddComponent = jest.fn().mockRejectedValue(new Error('Failed to add component'));
    (DesignArchitectureService.addComponent as jest.Mock).mockImplementation(mockAddComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const nameInput = screen.getByLabelText('Name');
    const typeInput = screen.getByLabelText('Type');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    fireEvent.change(nameInput, { target: { value: 'New Component' } });
    fireEvent.change(typeInput, { target: { value: 'Service' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockAddComponent).toHaveBeenCalledWith({ name: 'New Component', type: 'Service' });
    });

    await waitFor(() => {
      expect(screen.getByText('Error adding component.')).toBeInTheDocument();
    });
  });

  it('handles errors when deleting a component', async () => {
    const mockDeleteComponent = jest.fn().mockRejectedValue(new Error('Failed to delete component'));
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockDeleteComponent).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect(screen.getByText('Error deleting component.')).toBeInTheDocument();
    });
  });

  it('closes the add component modal when clicking cancel', async () => {
    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
    });
  });

  it('renders component names with correct aria labels for accessibility', () => {
    render(<DesignArchitecture />);
    const componentA = screen.getByText('Component A');
    expect(componentA).toHaveAccessibleName('Component A');
  });

  it('disables the submit button when name or type is empty', async () => {
    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const nameInput = screen.getByLabelText('Name');
    const typeInput = screen.getByLabelText('Type');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    expect(submitButton).toBeDisabled();

    fireEvent.change(nameInput, { target: { value: 'New Component' } });
    expect(submitButton).toBeDisabled();

    fireEvent.change(typeInput, { target: { value: 'Service' } });
    expect(submitButton).toBeEnabled();

    fireEvent.change(nameInput, { target: { value: '' } });
    expect(submitButton).toBeDisabled();
  });

  it('displays a confirmation dialog before deleting a component', async () => {
    const mockDeleteComponent = jest.fn().mockResolvedValue(undefined);
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    const { container } = render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText('Are you sure you want to delete this component?')).toBeInTheDocument();
    });

    const confirmDeleteButton = screen.getByRole('button', { name: 'Confirm Delete' });
    fireEvent.click(confirmDeleteButton);

    await waitFor(() => {
      expect(mockDeleteComponent).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.refreshData).toHaveBeenCalled();
    });
  });

  it('cancels the delete operation when clicking cancel in the confirmation dialog', async () => {
    const mockDeleteComponent = jest.fn().mockResolvedValue(undefined);
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    const { container } = render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText('Are you sure you want to delete this component?')).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(mockDeleteComponent).not.toHaveBeenCalled();
    });
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DesignArchitecture } from '../components/DesignArchitecture'; // Adjust the import path as needed
import { useDesignArchitectureData } from '../hooks/useDesignArchitectureData'; // Adjust the import path as needed
import { DesignArchitectureService } from '../services/DesignArchitectureService'; // Adjust the import path as needed
import '@testing-library/jest-dom';

jest.mock('../hooks/useDesignArchitectureData');
jest.mock('../services/DesignArchitectureService');

describe('DesignArchitecture Component', () => {
  const mockData = {
    architectureData: {
      title: 'Sample Architecture',
      description: 'This is a sample architecture description.',
      components: [
        { id: '1', name: 'Component A', type: 'Database' },
        { id: '2', name: 'Component B', type: 'API' },
      ],
    },
    isLoading: false,
    error: null,
  };

  const mockError = new Error('Failed to fetch architecture data');

  beforeEach(() => {
    jest.clearAllMocks();
    (useDesignArchitectureData as jest.Mock).mockReturnValue(mockData);
  });

  it('renders the component with architecture data', () => {
    render(<DesignArchitecture />);
    expect(screen.getByText('Sample Architecture')).toBeInTheDocument();
    expect(screen.getByText('This is a sample architecture description.')).toBeInTheDocument();
    expect(screen.getByText('Component A')).toBeInTheDocument();
    expect(screen.getByText('Component B')).toBeInTheDocument();
  });

  it('renders loading state', () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      isLoading: true,
    });
    render(<DesignArchitecture />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders error state', () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      error: mockError,
    });
    render(<DesignArchitecture />);
    expect(screen.getByText('Error: Failed to fetch architecture data')).toBeInTheDocument();
  });

  it('handles retry button click after an error', async () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      error: mockError,
      retry: jest.fn(),
    });
    render(<DesignArchitecture />);
    const retryButton = screen.getByRole('button', { name: 'Retry' });
    fireEvent.click(retryButton);
    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.retry).toHaveBeenCalled();
    });
  });

  it('renders empty state when no architecture data is available', () => {
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      architectureData: null,
      isLoading: false,
      error: null,
    });
    render(<DesignArchitecture />);
    expect(screen.getByText('No architecture data available.')).toBeInTheDocument();
  });

  it('simulates adding a new component', async () => {
    const mockAddComponent = jest.fn().mockResolvedValue({ id: '3', name: 'New Component', type: 'Service' });
    (DesignArchitectureService.addComponent as jest.Mock).mockImplementation(mockAddComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const nameInput = screen.getByLabelText('Name');
    const typeInput = screen.getByLabelText('Type');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    fireEvent.change(nameInput, { target: { value: 'New Component' } });
    fireEvent.change(typeInput, { target: { value: 'Service' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockAddComponent).toHaveBeenCalledWith({ name: 'New Component', type: 'Service' });
    });

    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.refreshData).toHaveBeenCalled();
    });

  });

  it('simulates deleting a component', async () => {
    const mockDeleteComponent = jest.fn().mockResolvedValue(undefined);
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockDeleteComponent).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.refreshData).toHaveBeenCalled();
    });
  });

  it('handles errors when adding a component', async () => {
    const mockAddComponent = jest.fn().mockRejectedValue(new Error('Failed to add component'));
    (DesignArchitectureService.addComponent as jest.Mock).mockImplementation(mockAddComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const nameInput = screen.getByLabelText('Name');
    const typeInput = screen.getByLabelText('Type');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    fireEvent.change(nameInput, { target: { value: 'New Component' } });
    fireEvent.change(typeInput, { target: { value: 'Service' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockAddComponent).toHaveBeenCalledWith({ name: 'New Component', type: 'Service' });
    });

    await waitFor(() => {
      expect(screen.getByText('Error adding component.')).toBeInTheDocument();
    });
  });

  it('handles errors when deleting a component', async () => {
    const mockDeleteComponent = jest.fn().mockRejectedValue(new Error('Failed to delete component'));
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockDeleteComponent).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect(screen.getByText('Error deleting component.')).toBeInTheDocument();
    });
  });

  it('closes the add component modal when clicking cancel', async () => {
    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
    });
  });

  it('renders component names with correct aria labels for accessibility', () => {
    render(<DesignArchitecture />);
    const componentA = screen.getByText('Component A');
    expect(componentA).toHaveAccessibleName('Component A');
  });

  it('disables the submit button when name or type is empty', async () => {
    render(<DesignArchitecture />);

    const addButton = screen.getByRole('button', { name: 'Add Component' });
    fireEvent.click(addButton);

    const nameInput = screen.getByLabelText('Name');
    const typeInput = screen.getByLabelText('Type');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    expect(submitButton).toBeDisabled();

    fireEvent.change(nameInput, { target: { value: 'New Component' } });
    expect(submitButton).toBeDisabled();

    fireEvent.change(typeInput, { target: { value: 'Service' } });
    expect(submitButton).toBeEnabled();

    fireEvent.change(nameInput, { target: { value: '' } });
    expect(submitButton).toBeDisabled();
  });

  it('displays a confirmation dialog before deleting a component', async () => {
    const mockDeleteComponent = jest.fn().mockResolvedValue(undefined);
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    const { container } = render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText('Are you sure you want to delete this component?')).toBeInTheDocument();
    });

    const confirmDeleteButton = screen.getByRole('button', { name: 'Confirm Delete' });
    fireEvent.click(confirmDeleteButton);

    await waitFor(() => {
      expect(mockDeleteComponent).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect((useDesignArchitectureData as jest.Mock).mock.results[0].value.refreshData).toHaveBeenCalled();
    });
  });

  it('cancels the delete operation when clicking cancel in the confirmation dialog', async () => {
    const mockDeleteComponent = jest.fn().mockResolvedValue(undefined);
    (DesignArchitectureService.deleteComponent as jest.Mock).mockImplementation(mockDeleteComponent);
    (useDesignArchitectureData as jest.Mock).mockReturnValue({
      ...mockData,
      refreshData: jest.fn(),
    });

    const { container } = render(<DesignArchitecture />);

    const deleteButton = screen.getAllByRole('button', { name: 'Delete' })[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText('Are you sure you want to delete this component?')).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(mockDeleteComponent).not.toHaveBeenCalled();
    });
  });
});