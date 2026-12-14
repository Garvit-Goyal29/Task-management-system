import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

const STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

function Dashboard() {
  const navigate = useNavigate();

  // Read logged-in user info from localStorage
  const savedUser = localStorage.getItem("user");
  const user = savedUser ? JSON.parse(savedUser) : null;

  // Task list and pagination state
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Create / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submittingForm, setSubmittingForm] = useState(false);

  // View task details modal state
  const [viewingTask, setViewingTask] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Delete confirmation modal state
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Tracks which task card is currently updating its status
  const [updatingId, setUpdatingId] = useState(null);

  function handleUnauthorized() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  async function fetchTasks() {
    try {
      const token = localStorage.getItem("token");
      const statusQuery = statusFilter ? `&status=${statusFilter}` : "";

      const response = await fetch(
        `http://localhost:5000/api/tasks?page=${page}&limit=${limit}&sort=${sortOrder}${statusQuery}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load tasks. Please try again.");
      }

      setTasks(data.tasks || []);
      setTotalRecords(data.totalRecords || 0);
      setTotalPages(data.totalPages || 0);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadTasks() {
      try {
        const token = localStorage.getItem("token");
        const statusQuery = statusFilter ? `&status=${statusFilter}` : "";

        const response = await fetch(
          `http://localhost:5000/api/tasks?page=${page}&limit=${limit}&sort=${sortOrder}${statusQuery}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to load tasks. Please try again.");
        }

        setTasks(data.tasks || []);
        setTotalRecords(data.totalRecords || 0);
        setTotalPages(data.totalPages || 0);
        setError("");
      } catch (err) {
        setError(err.message || "Failed to load tasks. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, [page, limit, statusFilter, sortOrder, navigate]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  function handleOpenCreate() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  async function handleFormSubmit(formData) {
    try {
      setSubmittingForm(true);
      setError("");
      const token = localStorage.getItem("token");

      const url = editingTask
        ? `http://localhost:5000/api/tasks/${editingTask._id}`
        : "http://localhost:5000/api/tasks";
      const method = editingTask ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not save task. Please try again.");
      }

      setIsFormOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Could not save task. Please try again.");
    } finally {
      setSubmittingForm(false);
    }
  }

  async function handleToggleComplete(task) {
    const isCurrentlyDone = Boolean(task.isCompleted || task.status === "completed");
    const nextCompleted = !isCurrentlyDone;
    try {
      setUpdatingId(task._id);
      setError("");
      const token = localStorage.getItem("token");

      const response = await fetch(`http://localhost:5000/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isCompleted: nextCompleted,
          status: nextCompleted ? "completed" : "pending",
        }),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update task completion.");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message || "Failed to update task completion.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleViewTask(taskId) {
    try {
      setLoadingDetail(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load task details.");
      }

      setViewingTask(data.task);
    } catch (err) {
      setError(err.message || "Failed to load task details.");
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTask) return;

    try {
      setDeleting(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await fetch(`http://localhost:5000/api/tasks/${deletingTask._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete task.");
      }

      setDeletingTask(null);

      // If we deleted the only task on a later page, go back one page
      if (tasks.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setError(err.message || "Failed to delete task.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Top Action & Filter Bar */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setLoading(true);
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Sort Order
              </label>
              <select
                value={sortOrder}
                onChange={(e) => {
                  setLoading(true);
                  setSortOrder(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Page Size
              </label>
              <select
                value={limit}
                onChange={(e) => {
                  setLoading(true);
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer self-start md:self-end"
          >
            + New Task
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        {/* Loading, Empty, or Task List */}
        {loading ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <p className="text-base font-medium text-gray-800">No tasks found</p>
            <p className="text-sm text-gray-500 mt-1">
              {statusFilter
                ? "Try changing the status filter or create a new task."
                : "Click '+ New Task' to create your first task."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onView={handleViewTask}
                onEdit={handleOpenEdit}
                onDelete={(t) => setDeletingTask(t)}
                onToggleComplete={handleToggleComplete}
                updatingId={updatingId}
              />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalRecords={totalRecords}
          onPageChange={(nextPage) => {
            setLoading(true);
            setPage(nextPage);
          }}
        />
      </main>

      {/* Create / Edit Task Modal */}
      {isFormOpen && (
        <TaskForm
          key={editingTask ? editingTask._id : "new"}
          initialTask={editingTask}
          onClose={() => {
            setIsFormOpen(false);
            setEditingTask(null);
          }}
          onSubmit={handleFormSubmit}
          submitting={submittingForm}
        />
      )}

      {/* View Task Details Modal */}
      {(viewingTask || loadingDetail) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-lg w-full max-w-md p-6">
            {loadingDetail ? (
              <p className="text-sm text-gray-500 text-center py-6">
                Loading task details...
              </p>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 break-words">
                    {viewingTask.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setViewingTask(null)}
                    className="text-sm text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Status: </span>
                    <span className="text-gray-900">
                      {STATUS_LABELS[viewingTask.status] || viewingTask.status}
                    </span>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700">Completed Flag: </span>
                    <span className="text-gray-900">
                      {viewingTask.isCompleted ? "True (Done)" : "False (Not Done)"}
                    </span>
                  </div>

                  <div>
                    <p className="font-medium text-gray-700 mb-1">Description:</p>
                    <p className="text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-3 whitespace-pre-wrap break-words">
                      {viewingTask.description || "No description provided."}
                    </p>
                  </div>

                  <div className="text-xs text-gray-400 pt-2 space-y-1">
                    <p>
                      Created: {new Date(viewingTask.createdAt).toLocaleString()}
                    </p>
                    <p>
                      Updated: {new Date(viewingTask.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setViewingTask(null)}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-lg w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Delete Task
            </h2>
            <p className="text-sm text-gray-600 mb-5">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900">
                &ldquo;{deletingTask.title}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingTask(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
