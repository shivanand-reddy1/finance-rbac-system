import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/httpError";
import { formatCurrency } from "../utils/format";

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    summary: null,
    categorySummary: [],
    trends: [],
    recent: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const summaryPromise = api.get("/dashboard/summary");

        if (user?.role === "viewer") {
          const summaryRes = await summaryPromise;
          console.log("Dashboard summary response:", summaryRes);
          const summaryData = summaryRes?.data?.data || {};

          setData({
            summary: {
              totalIncome: Number(summaryData.totalIncome ?? 0),
              totalExpense: Number(summaryData.totalExpense ?? 0),
              netBalance: Number(summaryData.netBalance ?? 0),
            },
            categorySummary: [],
            trends: [],
            recent: [],
          });
          return;
        }

        const [summaryRes, categoryRes, trendsRes, recentRes] =
          await Promise.all([
            summaryPromise,
            api.get("/dashboard/category-summary"),
            api.get("/dashboard/trends"),
            api.get("/dashboard/recent?limit=5"),
          ]);

        console.log("Dashboard summary response:", summaryRes);
        const summaryData = summaryRes?.data?.data || {};

        setData({
          summary: {
            totalIncome: Number(summaryData.totalIncome ?? 0),
            totalExpense: Number(summaryData.totalExpense ?? 0),
            netBalance: Number(summaryData.netBalance ?? 0),
          },
          categorySummary: categoryRes?.data?.data?.categorySummary || [],
          trends: trendsRes?.data?.data?.trends || [],
          recent: recentRes?.data?.data?.records || [],
        });
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load dashboard"));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.role]);

  if (loading) {
    return <div className="page-card">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="page-card error-text">{error}</div>;
  }

  return (
    <div className="stack">
      <div className="page-card">
        <h2>Summary</h2>
        {user?.role === "viewer" && (
          <p className="muted">
            Viewer access is summary-only. Use an analyst or admin account to
            view records and insights.
          </p>
        )}
        <div className="stats-grid">
          <article className="stat-card income">
            <p className="muted">Total Income</p>
            <h3>{formatCurrency(data.summary?.totalIncome ?? 0)}</h3>
          </article>
          <article className="stat-card expense">
            <p className="muted">Total Expense</p>
            <h3>{formatCurrency(data.summary?.totalExpense ?? 0)}</h3>
          </article>
          <article className="stat-card balance">
            <p className="muted">Net Balance</p>
            <h3>{formatCurrency(data.summary?.netBalance ?? 0)}</h3>
          </article>
        </div>
      </div>

      {user?.role !== "viewer" && (
        <>
          <div className="page-card">
            <h2>Category Summary</h2>
            {data.categorySummary.length === 0 ? (
              <p className="muted">No data available</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Income</th>
                    <th>Expense</th>
                    <th>Net</th>
                  </tr>
                </thead>
                <tbody>
                  {data.categorySummary.map((item) => (
                    <tr key={item.category}>
                      <td>{item.category}</td>
                      <td>{formatCurrency(item.incomeTotal)}</td>
                      <td>{formatCurrency(item.expenseTotal)}</td>
                      <td>{formatCurrency(item.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="page-card">
            <h2>Monthly Trends</h2>
            {data.trends.length === 0 ? (
              <p className="muted">No data available</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Month</th>
                    <th>Income</th>
                    <th>Expense</th>
                    <th>Net</th>
                  </tr>
                </thead>
                <tbody>
                  {data.trends.map((item) => (
                    <tr key={`${item.year}-${item.month}`}>
                      <td>{item.year}</td>
                      <td>{item.month}</td>
                      <td>{formatCurrency(item.totalIncome)}</td>
                      <td>{formatCurrency(item.totalExpense)}</td>
                      <td>{formatCurrency(item.netBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="page-card">
            <h2>Recent Activity</h2>
            {data.recent.length === 0 ? (
              <p className="muted">No records found</p>
            ) : (
              <ul className="record-list">
                {data.recent.map((item) => (
                  <li key={item._id}>
                    <strong>{item.category}</strong>
                    <span>{item.type}</span>
                    <span>{formatCurrency(item.amount)}</span>
                    <span>{new Date(item.date).toLocaleDateString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
