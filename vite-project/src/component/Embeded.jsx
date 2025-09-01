import React, { useEffect, useState } from "react";
import { embedDashboard } from "@superset-ui/embedded-sdk";

export default function SupersetDashboard() {
  const [token, setToken] = useState(null);
  const [productLines, setProductLines] = useState([]);
  const [selectedProductLine, setSelectedProductLine] = useState("");

  const dashboardId = "0ca85b14-d815-4107-8f5f-adea5e49bc39"; // dashboard UUID
  const datasetId = 25; // dataset ID

  // 🔑 Fetch guest token from Superset
  const fetchGuestToken = async () => {
    try {
      const res = await fetch("/api/v1/security/guest_token/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer <YOUR_ACCESS_TOKEN>`,
        },
        body: JSON.stringify({
          user: {
            username: "embedded",
            first_name: "Embedded",
            last_name: "User",
          },
          resources: [
            {
              type: "dashboard",
              id: dashboardId,
            },
          ],
          rls: [],
        }),
      });

      if (!res.ok) throw new Error(`Superset error ${res.status}`);
      const data = await res.json();
      setToken(data.token);
    } catch (err) {
      console.error("Error fetching guest token:", err);
    }
  };

  // 🔍 Fetch compaany_id values dynamically
  const fetchProductLines = async () => {
    try {
      const res = await fetch("/api/v1/chart/data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          datasource: { id: datasetId, type: "table" },
          queries: [
            {
              columns: ["company_id"],
              row_limit: 1000,
            },
          ],
        }),
      });

      if (!res.ok) throw new Error(`Superset error ${res.status}`);
      const result = await res.json();

      if (result?.result?.[0]?.data) {
        const uniqueValues = [
          ...new Set(result.result[0].data.map((row) => row.company_id)),
        ];
        setProductLines(uniqueValues);
      }
    } catch (err) {
      console.error("Error fetching company_id values:", err);
    }
  };

  // 📦 Embed dashboard with selected filter
  const embedSuperset = (currentToken) => {
  if (!currentToken) return;

  const mountPoint = document.getElementById("superset-container");
  if (mountPoint) {
    mountPoint.innerHTML = ""; // Clear previous embed
  }

  embedDashboard({
    id: dashboardId,
    supersetDomain: "https://superset-develop.solargraf.com/",
    initialFilters:  {
        company_id: {
          operator: "IN",
          value: [selectedProductLine], // dynamically set from your app
        },
      },
    mountPoint,
    fetchGuestToken: () => currentToken,
    dashboardUiConfig: { 
      hideTitle: false,
      filters: {
        expanded: true,
      }
    },
  
    iframeSandboxExtras: ['allow-top-navigation', 'allow-popups-to-escape-sandbox'],
  });
};


  // 🔁 Lifecycle hooks
  useEffect(() => {
    fetchGuestToken();
  }, []);

  useEffect(() => {
    if (!token) return;

    const run = async () => {
      await fetchProductLines();
      embedSuperset(token);
    };

    run();
  }, [token, selectedProductLine]);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">📊 Superset Dashboard</h2>

      <div className="mb-4">
        <label className="mr-2">Select Product Line:</label>
        <select
          value={selectedProductLine}
          onChange={(e) => setSelectedProductLine(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All</option>
          {productLines.map((line, idx) => (
            <option key={idx} value={line}>
              {line}
            </option>
          ))}
        </select>
      </div>

      <div
        id="superset-container"
        style={{ width: "100%", height: "700px", border: "1px solid #ccc" }}
      />
    </div>
  );
}
