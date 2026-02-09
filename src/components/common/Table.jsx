const Table = ({ children, className = '' }) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-dark-700">
      <table className={`table ${className}`}>
        {children}
      </table>
    </div>
  );
};

const TableHead = ({ children }) => (
  <thead className="bg-dark-800/50">{children}</thead>
);

const TableBody = ({ children }) => <tbody>{children}</tbody>;

const TableRow = ({ children, className = '' }) => (
  <tr className={className}>{children}</tr>
);

const TableHeader = ({ children, className = '' }) => (
  <th className={`px-6 py-4 text-xs font-semibold tracking-wider text-dark-400 uppercase ${className}`}>
    {children}
  </th>
);

const TableCell = ({ children, className = '' }) => (
  <td className={`px-6 py-4 text-dark-200 border-b border-dark-700 ${className}`}>
    {children}
  </td>
);

Table.Head = TableHead;
Table.Body = TableBody;
Table.Row = TableRow;
Table.Header = TableHeader;
Table.Cell = TableCell;

export default Table;
