function Navbar({ user, onLogout }) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Task Manager</h1>
          <p className="text-xs text-gray-500">Organize your daily tasks simply</p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4">
          {user && (
            <div className="text-sm text-gray-700">
              <span className="font-medium">{user.name}</span>
              <span className="hidden sm:inline text-gray-400 ml-2">({user.email})</span>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
