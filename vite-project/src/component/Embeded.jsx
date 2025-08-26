import React, { useEffect, useState } from "react";
import { embedDashboard } from "@superset-ui/embedded-sdk";

export default function SupersetDashboard() {
  const [token, setToken] = useState(null);
  const [productLines, setProductLines] = useState([]);
  const [selectedProductLine, setSelectedProductLine] = useState("");

  const dashboardId = "e9d81578-ce34-4574-b210-1dd73ac3e3df"; // dashboard UUID
  const datasetId = 24; // dataset ID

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
            username: "Gamma",
            first_name: "Rahul",
            last_name: "Malu",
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

  // 🔍 Fetch product_line values dynamically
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
              columns: ["product_line"],
              row_limit: 1000,
            },
          ],
        }),
      });

      if (!res.ok) throw new Error(`Superset error ${res.status}`);
      const result = await res.json();

      if (result?.result?.[0]?.data) {
        const uniqueValues = [
          ...new Set(result.result[0].data.map((row) => row.product_line)),
        ];
        setProductLines(uniqueValues);
      }
    } catch (err) {
      console.error("Error fetching product_line values:", err);
    }
  };

  // 📦 Embed dashboard with selected filter
  const embedSuperset = (currentToken) => {
    if (!currentToken) return;

    const mountPoint = document.getElementById("superset-container");
    if (mountPoint) {
      mountPoint.innerHTML = ""; // Clear previous embed
    }

    console.log('Selected Product Line:', selectedProductLine);
    
    const filters = selectedProductLine 
      ? {
          "product_line": {
            "operator": "IN",
            "value": [selectedProductLine]
          }
        }
      : {};
    
    console.log('Applied Filters:', filters);

    embedDashboard({
      id: dashboardId,
      supersetDomain: "http://localhost:8088",
      mountPoint,
      fetchGuestToken: async () => currentToken,
      dashboardUiConfig: {
        hideTitle: true,
        filters: {
          expanded: true,
        },
      },
      initialFilters: filters,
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
