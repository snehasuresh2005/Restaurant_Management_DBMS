export default function DataTable({
  columns,
  data,
  emptyMessage = "No data available",
}) {
  return (
    <div className="overflow-x-auto rounded-lg shadow">
      <table className="w-full bg-white border-collapse">
        <thead>
          <tr className="bg-gray-200 border-b-2 border-gray-300">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-r last:border-r-0 border-gray-300"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-gray-500 italic"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row.id || idx}
                className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-sm text-gray-800 border-r last:border-r-0 border-gray-200"
                  >
                    {col.render
                      ? col.render(row[col.key], row)
                      : row[col.key] || "—"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
