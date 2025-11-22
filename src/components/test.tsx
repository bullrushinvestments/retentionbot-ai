import React, { useState, useEffect, useCallback } from 'react';

interface Test {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface WriteTestsProps {
  initialTests?: Test[];
  onSave?: (test: Omit<Test, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Test | null>;
  onUpdate?: (test: Test) => Promise<Test | null>;
  onDelete?: (testId: string) => Promise<boolean>;
}

const WriteTests: React.FC<WriteTestsProps> = ({ initialTests = [], onSave, onUpdate, onDelete }) => {
  const [tests, setTests] = useState<Test[]>(initialTests);
  const [newTestTitle, setNewTestTitle] = useState<string>('');
  const [newTestDescription, setNewTestDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);

  useEffect(() => {
    setTests(initialTests);
  }, [initialTests]);

  const handleCreateTest = useCallback(async () => {
    if (!newTestTitle.trim()) {
      setError('Test title is required.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (onSave) {
        const newTest = await onSave({
          title: newTestTitle,
          description: newTestDescription,
          status: 'draft',
        });

        if (newTest) {
          setTests((prevTests) => [...prevTests, newTest]);
          setNewTestTitle('');
          setNewTestDescription('');
        } else {
          setError('Failed to create test.');
        }
      } else {
        const newTest: Test = {
          id: String(Math.random()),
          title: newTestTitle,
          description: newTestDescription,
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setTests((prevTests) => [...prevTests, newTest]);
        setNewTestTitle('');
        setNewTestDescription('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create test.');
    } finally {
      setLoading(false);
    }
  }, [newTestTitle, newTestDescription, onSave]);

  const handleUpdateTest = useCallback(async (updatedTest: Test) => {
    setLoading(true);
    setError(null);

    try {
      if (onUpdate) {
        const updated = await onUpdate(updatedTest);
        if (updated) {
          setTests((prevTests) =>
            prevTests.map((test) => (test.id === updatedTest.id ? updated : test))
          );
          setSelectedTest(updated);
        } else {
          setError('Failed to update test.');
        }
      } else {
        setTests((prevTests) =>
          prevTests.map((test) => (test.id === updatedTest.id ? updatedTest : test))
        );
        setSelectedTest(updatedTest);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update test.');
    } finally {
      setLoading(false);
    }
  }, [onUpdate]);

  const handleDeleteTest = useCallback(async (testId: string) => {
    setLoading(true);
    setError(null);

    try {
      if (onDelete) {
        const deleted = await onDelete(testId);
        if (deleted) {
          setTests((prevTests) => prevTests.filter((test) => test.id !== testId));
          setSelectedTest(null);
        } else {
          setError('Failed to delete test.');
        }
      } else {
        setTests((prevTests) => prevTests.filter((test) => test.id !== testId));
        setSelectedTest(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to delete test.');
    } finally {
      setLoading(false);
    }
  }, [onDelete]);

  const handleSelectTest = (test: Test) => {
    setSelectedTest(test);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Write Tests</h1>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline">{error}</span>
      </div>}

      {loading && <div className="text-gray-500">Loading...</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Test List */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold mb-2">Tests</h2>
          <ul>
            {tests.map((test) => (
              <li key={test.id} className="py-2 border-b last:border-b-0">
                <button
                  onClick={() => handleSelectTest(test)}
                  className={`w-full text-left hover:bg-gray-100 p-2 rounded ${selectedTest?.id === test.id ? 'bg-gray-100' : ''}`}
                  aria-label={`View test: ${test.title}`}
                >
                  {test.title}
                </button>
              </li>
            ))}
          </ul>

          {/* Create New Test Form */}
          <div className="mt-4">
            <h3 className="text-md font-semibold mb-2">Create New Test</h3>
            <input
              type="text"
              placeholder="Test Title"
              value={newTestTitle}
              onChange={(e) => setNewTestTitle(e.target.value)}
              className="w-full p-2 border rounded mb-2"
              aria-label="Test Title"
            />
            <textarea
              placeholder="Test Description"
              value={newTestDescription}
              onChange={(e) => setNewTestDescription(e.target.value)}
              className="w-full p-2 border rounded mb-2"
              aria-label="Test Description"
            />
            <button
              onClick={handleCreateTest}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              disabled={loading}
            >
              Create Test
            </button>
          </div>
        </div>

        {/* Test Details */}
        <div className="bg-white shadow rounded p-4">
          {selectedTest ? (
            <>
              <h2 className="text-lg font-semibold mb-2">Test Details</h2>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="title">
                Title:
              </label>
              <input
                type="text"
                id="title"
                value={selectedTest.title}
                onChange={(e) => handleUpdateTest({ ...selectedTest, title: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mb-2"
                aria-label="Test Title"
              />

              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
                Description:
              </label>
              <textarea
                id="description"
                value={selectedTest.description}
                onChange={(e) => handleUpdateTest({ ...selectedTest, description: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mb-2"
                aria-label="Test Description"
              />

              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="status">
                Status:
              </label>
              <select
                id="status"
                value={selectedTest.status}
                onChange={(e) => handleUpdateTest({ ...selectedTest, status: e.target.value as 'draft' | 'published' | 'archived' })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mb-2"
                aria-label="Test Status"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <button
                onClick={() => handleDeleteTest(selectedTest.id)}
                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                disabled={loading}
              >
                Delete Test
              </button>
            </>
          ) : (
            <p>Select a test to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WriteTests;

import React, { useState, useEffect, useCallback } from 'react';

interface Test {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface WriteTestsProps {
  initialTests?: Test[];
  onSave?: (test: Omit<Test, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Test | null>;
  onUpdate?: (test: Test) => Promise<Test | null>;
  onDelete?: (testId: string) => Promise<boolean>;
}

const WriteTests: React.FC<WriteTestsProps> = ({ initialTests = [], onSave, onUpdate, onDelete }) => {
  const [tests, setTests] = useState<Test[]>(initialTests);
  const [newTestTitle, setNewTestTitle] = useState<string>('');
  const [newTestDescription, setNewTestDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);

  useEffect(() => {
    setTests(initialTests);
  }, [initialTests]);

  const handleCreateTest = useCallback(async () => {
    if (!newTestTitle.trim()) {
      setError('Test title is required.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (onSave) {
        const newTest = await onSave({
          title: newTestTitle,
          description: newTestDescription,
          status: 'draft',
        });

        if (newTest) {
          setTests((prevTests) => [...prevTests, newTest]);
          setNewTestTitle('');
          setNewTestDescription('');
        } else {
          setError('Failed to create test.');
        }
      } else {
        const newTest: Test = {
          id: String(Math.random()),
          title: newTestTitle,
          description: newTestDescription,
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setTests((prevTests) => [...prevTests, newTest]);
        setNewTestTitle('');
        setNewTestDescription('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create test.');
    } finally {
      setLoading(false);
    }
  }, [newTestTitle, newTestDescription, onSave]);

  const handleUpdateTest = useCallback(async (updatedTest: Test) => {
    setLoading(true);
    setError(null);

    try {
      if (onUpdate) {
        const updated = await onUpdate(updatedTest);
        if (updated) {
          setTests((prevTests) =>
            prevTests.map((test) => (test.id === updatedTest.id ? updated : test))
          );
          setSelectedTest(updated);
        } else {
          setError('Failed to update test.');
        }
      } else {
        setTests((prevTests) =>
          prevTests.map((test) => (test.id === updatedTest.id ? updatedTest : test))
        );
        setSelectedTest(updatedTest);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update test.');
    } finally {
      setLoading(false);
    }
  }, [onUpdate]);

  const handleDeleteTest = useCallback(async (testId: string) => {
    setLoading(true);
    setError(null);

    try {
      if (onDelete) {
        const deleted = await onDelete(testId);
        if (deleted) {
          setTests((prevTests) => prevTests.filter((test) => test.id !== testId));
          setSelectedTest(null);
        } else {
          setError('Failed to delete test.');
        }
      } else {
        setTests((prevTests) => prevTests.filter((test) => test.id !== testId));
        setSelectedTest(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to delete test.');
    } finally {
      setLoading(false);
    }
  }, [onDelete]);

  const handleSelectTest = (test: Test) => {
    setSelectedTest(test);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Write Tests</h1>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline">{error}</span>
      </div>}

      {loading && <div className="text-gray-500">Loading...</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Test List */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold mb-2">Tests</h2>
          <ul>
            {tests.map((test) => (
              <li key={test.id} className="py-2 border-b last:border-b-0">
                <button
                  onClick={() => handleSelectTest(test)}
                  className={`w-full text-left hover:bg-gray-100 p-2 rounded ${selectedTest?.id === test.id ? 'bg-gray-100' : ''}`}
                  aria-label={`View test: ${test.title}`}
                >
                  {test.title}
                </button>
              </li>
            ))}
          </ul>

          {/* Create New Test Form */}
          <div className="mt-4">
            <h3 className="text-md font-semibold mb-2">Create New Test</h3>
            <input
              type="text"
              placeholder="Test Title"
              value={newTestTitle}
              onChange={(e) => setNewTestTitle(e.target.value)}
              className="w-full p-2 border rounded mb-2"
              aria-label="Test Title"
            />
            <textarea
              placeholder="Test Description"
              value={newTestDescription}
              onChange={(e) => setNewTestDescription(e.target.value)}
              className="w-full p-2 border rounded mb-2"
              aria-label="Test Description"
            />
            <button
              onClick={handleCreateTest}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              disabled={loading}
            >
              Create Test
            </button>
          </div>
        </div>

        {/* Test Details */}
        <div className="bg-white shadow rounded p-4">
          {selectedTest ? (
            <>
              <h2 className="text-lg font-semibold mb-2">Test Details</h2>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="title">
                Title:
              </label>
              <input
                type="text"
                id="title"
                value={selectedTest.title}
                onChange={(e) => handleUpdateTest({ ...selectedTest, title: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mb-2"
                aria-label="Test Title"
              />

              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
                Description:
              </label>
              <textarea
                id="description"
                value={selectedTest.description}
                onChange={(e) => handleUpdateTest({ ...selectedTest, description: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mb-2"
                aria-label="Test Description"
              />

              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="status">
                Status:
              </label>
              <select
                id="status"
                value={selectedTest.status}
                onChange={(e) => handleUpdateTest({ ...selectedTest, status: e.target.value as 'draft' | 'published' | 'archived' })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mb-2"
                aria-label="Test Status"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <button
                onClick={() => handleDeleteTest(selectedTest.id)}
                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                disabled={loading}
              >
                Delete Test
              </button>
            </>
          ) : (
            <p>Select a test to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WriteTests;