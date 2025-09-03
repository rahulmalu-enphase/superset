import React, { useEffect, useState } from "react";
import { embedDashboard } from "@superset-ui/embedded-sdk";

export default function SupersetDashboard() {
  const [token, setToken] = useState(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");

  const dashboardId = "94fb2ad5-1b16-4a68-abbd-4430d7e2df9c"; // dashboard UUID
  const datasetId = 26; // dataset ID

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
          rls: selectedCompanyId?[
            {
              clause: `company_id = '${selectedCompanyId}'`,
              dataset: datasetId
            }
          ]:[],
        }),
      });

      if (!res.ok) throw new Error(`Superset error ${res.status}`);
      const data = await res.json();
      setToken(data.token);
    } catch (err) {
      console.error("Error fetching guest token:", err);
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
    mountPoint,
    fetchGuestToken: () => currentToken,
   dashboardUiConfig: { 
      hideTitle: false,
      hideFilterBar: true,     // Hide the filter bar completely
      filters: {
        visible: false,        // Make filters invisible
        expanded: false,       // Ensure filters are not expanded
      }
    },
  
    iframeSandboxExtras: ['allow-top-navigation', 'allow-popups-to-escape-sandbox'],
  });
};


  // 🔁 Lifecycle hooks
  useEffect(() => {
    fetchGuestToken();
  }, [selectedCompanyId]);

  useEffect(() => {
    if (!token) return;

    const run = async () => {
      embedSuperset(token);
    };

    run();
  }, [token, selectedCompanyId]);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">📊 Superset Dashboard</h2>

      <div className="mb-4">
        <label className="mr-2">Enter Company ID:</label>
        <input
          type="number"
          value={selectedCompanyId}
          onChange={(e) => setSelectedCompanyId(e.target.value)}
          placeholder="Enter company ID"
          className="border p-2 rounded"
        />
      </div>

      <div
        id="superset-container"
        style={{ width: "100%", height: "700px", border: "1px solid #ccc" }}
      />
    </div>
  );
}
