import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { formatCurrency } from "../utils/format";
import { getApiErrorMessage } from "../utils/httpError";

const initialForm = {
  amount: "",
  type: "expense",
  category: "",
  date: "",
  notes: "",
};

const RecordsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [records, setRecords] = useState([]);
  const [filters, setFilters] = useState({
    type: "",
    category: "",
    startDate: "",
    endDate: "",
  });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categoryOptions = useMemo(() => {
    const unique = new Set(records.map((record) => record.category));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [records]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.category) params.set("category", filters.category);
    if (filters.startDate) params.set("startDate", filters.startDate);
    if (filters.endDate) params.set("endDate", filters.endDate);
    const q = params.toString();
    return q ? `?${q}` : "";
  }, [filters]);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/records${queryString}`);
      setRecords(response.data.data.records);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load records"));
    } finally {
      setLoading(false);
    }
  }, [queryString]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (editingId) {
        await api.put(`/records/${editingId}`, payload);
        toast.success("Record updated");
      } else {
        await api.post("/records", payload);
        toast.success("Record created");
      }

      setForm(initialForm);
      setEditingId(null);
      await loadRecords();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to save record"));
    }
  };

  const onEdit = (record) => {
    setEditingId(record._id);
    setForm({
      amount: String(record.amount),
      type: record.type,
      category: record.category,
      date: new Date(record.date).toISOString().slice(0, 10),
      notes: record.notes || "",
    });
  };

  const onDelete = async (recordId) => {
    try {
      await api.delete(`/records/${recordId}`);
      toast.success("Record deleted");
      await loadRecords();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to delete record"));
    }
  };

  return (
    <div className="stack">
      <div className="page-card">
        <h2>Records</h2>

        <div className="inline-form">
          <select
            value={filters.type}
            onChange={(e) =>
              setFilters((f) => ({ ...f, type: e.target.value }))
            }
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={filters.category}
            onChange={(e) =>
              setFilters((f) => ({ ...f, category: e.target.value }))
            }
          >
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters((f) => ({ ...f, startDate: e.target.value }))
            }
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters((f) => ({ ...f, endDate: e.target.value }))
            }
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Loading records...</p>
        ) : records.length === 0 ? (
          <p className="muted">No records found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Notes</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>{record.type}</td>
                  <td>{record.category}</td>
                  <td>{formatCurrency(record.amount)}</td>
                  <td>{record.notes}</td>
                  {isAdmin && (
                    <td>
                      <button type="button" onClick={() => onEdit(record)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(record._id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isAdmin && (
        <form className="page-card stack" onSubmit={onSubmit}>
          <h2>{editingId ? "Update Record" : "Create Record"}</h2>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            required
          />
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            required
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input
            placeholder="Category"
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({ ...f, category: e.target.value }))
            }
            required
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required
          />
          <input
            placeholder="Notes"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <div className="inline-form">
            <button type="submit">{editingId ? "Update" : "Create"}</button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};

export default RecordsPage;
