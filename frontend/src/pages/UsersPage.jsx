import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { getApiErrorMessage } from "../utils/httpError";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/users?page=1&limit=20");
      setUsers(response.data.data.users);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const onUpdate = async (userId, patch) => {
    try {
      await api.put(`/users/${userId}`, patch);
      toast.success("User updated");
      await loadUsers();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update user"));
    }
  };

  const onDeactivate = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      toast.success("User deactivated");
      await loadUsers();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to deactivate user"));
    }
  };

  return (
    <div className="page-card stack">
      <h2>Users</h2>
      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p className="muted">No data available</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <select
                    value={user.role}
                    onChange={(e) =>
                      onUpdate(user._id, { role: e.target.value })
                    }
                  >
                    <option value="viewer">viewer</option>
                    <option value="analyst">analyst</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>
                  <select
                    value={user.status}
                    onChange={(e) =>
                      onUpdate(user._id, { status: e.target.value })
                    }
                  >
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                  </select>
                </td>
                <td>
                  <button type="button" onClick={() => onDeactivate(user._id)}>
                    Deactivate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UsersPage;
