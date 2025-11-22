export default function Navbar() {
  return (
    <header className="bg-white shadow flex justify-between items-center px-6 py-3">
      <h1 className="text-lg font-semibold text-gray-700">
        Restaurant Management Dashboard
      </h1>
      <div className="flex items-center gap-3 text-gray-600">
        <span>Welcome, Admin</span>
        <img
          src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
          alt="User"
          className="w-8 h-8 rounded-full"
        />
      </div>
    </header>
  );
}
