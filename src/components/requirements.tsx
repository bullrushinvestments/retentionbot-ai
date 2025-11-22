import React, { useState, useEffect } from 'react';

interface Requirement {
  id: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'inProgress' | 'completed';
}

interface GatherRequirementsProps {
  initialRequirements?: Requirement[];
  onRequirementsChange: (requirements: Requirement[]) => void;
}

const GatherRequirements: React.FC<GatherRequirementsProps> = ({ initialRequirements = [], onRequirementsChange }) => {
  const [requirements, setRequirements] = useState<Requirement[]>(initialRequirements);
  const [newRequirementDescription, setNewRequirementDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onRequirementsChange(requirements);
  }, [requirements, onRequirementsChange]);

  const handleAddRequirement = async () => {
    if (!newRequirementDescription.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      const newRequirement: Requirement = {
        id: Math.random().toString(36).substring(2, 15),
        description: newRequirementDescription,
        priority: 'medium',
        status: 'open',
      };

      setRequirements([...requirements, newRequirement]);
      setNewRequirementDescription('');
    } catch (err: any) {
      setError(err.message || 'Failed to add requirement.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRequirement = (id: string, updatedRequirement: Partial<Requirement>) => {
    setRequirements(
      requirements.map(req =>
        req.id === id ? { ...req, ...updatedRequirement } : req
      )
    );
  };

  const handleDeleteRequirement = async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      setRequirements(requirements.filter(req => req.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete requirement.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-semibold mb-4">Gather Requirements</h2>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline">{error}</span>
      </div>}

      <div className="mb-4">
        <label htmlFor="newRequirement" className="block text-gray-700 text-sm font-bold mb-2">New Requirement:</label>
        <div className="flex">
          <input
            type="text"
            id="newRequirement"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter requirement description"
            value={newRequirementDescription}
            onChange={(e) => setNewRequirementDescription(e.target.value)}
            aria-label="New Requirement Description"
          />
          <button
            className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded ml-2 focus:outline-none focus:shadow-outline ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={handleAddRequirement}
            disabled={isLoading}
          >
            {isLoading ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      {requirements.length > 0 ? (
        <ul className="divide-y divide-gray-200">
          {requirements.map((requirement) => (
            <li key={requirement.id} className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-800">{requirement.description}</p>
                  <div className="flex items-center mt-2">
                    <span className="mr-2 text-sm text-gray-500">Priority:</span>
                    <select
                      value={requirement.priority}
                      onChange={(e) => handleUpdateRequirement(requirement.id, { priority: e.target.value as Requirement['priority'] })}
                      className="shadow appearance-none border rounded py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                      aria-label={`Priority for requirement ${requirement.description}`}
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    <span className="ml-4 mr-2 text-sm text-gray-500">Status:</span>
                    <select
                      value={requirement.status}
                      onChange={(e) => handleUpdateRequirement(requirement.id, { status: e.target.value as Requirement['status'] })}
                      className="shadow appearance-none border rounded py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                      aria-label={`Status for requirement ${requirement.description}`}
                    >
                      <option value="open">Open</option>
                      <option value="inProgress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                <button
                  className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  onClick={() => handleDeleteRequirement(requirement.id)}
                  aria-label={`Delete requirement ${requirement.description}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No requirements added yet.</p>
      )}
    </div>
  );
};

export default GatherRequirements;

import React, { useState, useEffect } from 'react';

interface Requirement {
  id: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'inProgress' | 'completed';
}

interface GatherRequirementsProps {
  initialRequirements?: Requirement[];
  onRequirementsChange: (requirements: Requirement[]) => void;
}

const GatherRequirements: React.FC<GatherRequirementsProps> = ({ initialRequirements = [], onRequirementsChange }) => {
  const [requirements, setRequirements] = useState<Requirement[]>(initialRequirements);
  const [newRequirementDescription, setNewRequirementDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onRequirementsChange(requirements);
  }, [requirements, onRequirementsChange]);

  const handleAddRequirement = async () => {
    if (!newRequirementDescription.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      const newRequirement: Requirement = {
        id: Math.random().toString(36).substring(2, 15),
        description: newRequirementDescription,
        priority: 'medium',
        status: 'open',
      };

      setRequirements([...requirements, newRequirement]);
      setNewRequirementDescription('');
    } catch (err: any) {
      setError(err.message || 'Failed to add requirement.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRequirement = (id: string, updatedRequirement: Partial<Requirement>) => {
    setRequirements(
      requirements.map(req =>
        req.id === id ? { ...req, ...updatedRequirement } : req
      )
    );
  };

  const handleDeleteRequirement = async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      setRequirements(requirements.filter(req => req.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete requirement.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-semibold mb-4">Gather Requirements</h2>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline">{error}</span>
      </div>}

      <div className="mb-4">
        <label htmlFor="newRequirement" className="block text-gray-700 text-sm font-bold mb-2">New Requirement:</label>
        <div className="flex">
          <input
            type="text"
            id="newRequirement"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter requirement description"
            value={newRequirementDescription}
            onChange={(e) => setNewRequirementDescription(e.target.value)}
            aria-label="New Requirement Description"
          />
          <button
            className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded ml-2 focus:outline-none focus:shadow-outline ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={handleAddRequirement}
            disabled={isLoading}
          >
            {isLoading ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      {requirements.length > 0 ? (
        <ul className="divide-y divide-gray-200">
          {requirements.map((requirement) => (
            <li key={requirement.id} className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-800">{requirement.description}</p>
                  <div className="flex items-center mt-2">
                    <span className="mr-2 text-sm text-gray-500">Priority:</span>
                    <select
                      value={requirement.priority}
                      onChange={(e) => handleUpdateRequirement(requirement.id, { priority: e.target.value as Requirement['priority'] })}
                      className="shadow appearance-none border rounded py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                      aria-label={`Priority for requirement ${requirement.description}`}
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    <span className="ml-4 mr-2 text-sm text-gray-500">Status:</span>
                    <select
                      value={requirement.status}
                      onChange={(e) => handleUpdateRequirement(requirement.id, { status: e.target.value as Requirement['status'] })}
                      className="shadow appearance-none border rounded py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                      aria-label={`Status for requirement ${requirement.description}`}
                    >
                      <option value="open">Open</option>
                      <option value="inProgress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                <button
                  className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  onClick={() => handleDeleteRequirement(requirement.id)}
                  aria-label={`Delete requirement ${requirement.description}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No requirements added yet.</p>
      )}
    </div>
  );
};

export default GatherRequirements;