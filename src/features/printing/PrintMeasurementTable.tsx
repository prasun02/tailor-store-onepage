import { snapshotEntries } from './printModel';

type PrintMeasurementTableProps = {
  values: Record<string, unknown>;
  title?: string;
  limit?: number;
};

export function PrintMeasurementTable({ values, title = 'Measurements', limit }: PrintMeasurementTableProps) {
  const entries = snapshotEntries(values).slice(0, limit);

  return (
    <section className="print-section">
      <h3 className="print-section-title">{title}</h3>
      {entries.length === 0 ? (
        <p className="print-muted">No measurement snapshot.</p>
      ) : (
        <table className="print-table">
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.key}>
                <th scope="row">{entry.label}</th>
                <td>{entry.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
