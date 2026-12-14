// Map each task status to a readable label and color badge
const STATUS_STYLES = {
  pending: {
    label: "Pending",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
  },
  completed: {
    label: "Completed",
    badge: "bg-green-100 text-green-800 border-green-200",
  },
};

function TaskCard({ task, onView, onEdit, onDelete, onToggleComplete, updatingId }) {
  const isDone = Boolean(task.isCompleted || task.status === "completed");
  const statusInfo = STATUS_STYLES[isDone ? "completed" : task.status] || STATUS_STYLES.pending;

  const formattedDate = new Date(task.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const isUpdating = updatingId === task._id;

  return (
    <div
      className={`border rounded-xl p-5 shadow-xs transition-all duration-200 ${
        isDone
          ? "bg-green-50/60 border-green-200"
          : "bg-white border-gray-200 hover:border-gray-300"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          {/* Creative Radio Button for Task Completion */}
          <label
            title={isDone ? "Completed — click to reopen" : "Mark task as done"}
            className={`group relative mt-0.5 flex items-center gap-2 shrink-0 select-none ${
              isUpdating ? "opacity-50 cursor-wait" : "cursor-pointer"
            }`}
          >
            <input
              type="radio"
              name={`task-done-${task._id}`}
              checked={isDone}
              disabled={isUpdating}
              onChange={() => {}}
              onClick={() => onToggleComplete(task)}
              aria-label={`Mark ${task.title} as done`}
              className="sr-only"
            />
            <span
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                isDone
                  ? "border-green-600 bg-green-600 shadow-sm shadow-green-200 scale-105"
                  : "border-gray-300 bg-white group-hover:border-blue-500 group-hover:ring-4 group-hover:ring-blue-50"
              }`}
            >
              {isDone ? (
                <svg
                  className="w-3.5 h-3.5 text-white"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.704 5.29a1 1 0 010 1.42l-7.25 7.25a1 1 0 01-1.415 0l-3.25-3.25a1 1 0 111.414-1.42l2.543 2.544 6.543-6.544a1 1 0 011.415 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <span className="w-2 h-2 rounded-full bg-blue-500 opacity-0 group-hover:opacity-60 transition-opacity" />
              )}
            </span>
          </label>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <h3
                className={`text-base font-semibold break-words transition-colors ${
                  isDone ? "line-through text-gray-500" : "text-gray-900"
                }`}
              >
                {task.title}
              </h3>

              <span
                className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border ${statusInfo.badge}`}
              >
                {statusInfo.label}
              </span>

              {isDone && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                  Done
                </span>
              )}
            </div>

            <p
              className={`text-sm line-clamp-2 break-words ${
                isDone ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {task.description || "No description provided."}
            </p>

            <p className="text-xs text-gray-400 mt-2">
              Created on {formattedDate}
              {isUpdating && <span className="ml-2 text-blue-600">Updating...</span>}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 pl-9 sm:pl-0">
          <button
            type="button"
            onClick={() => onView(task._id)}
            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
          >
            View
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskCard;
