import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../constants/env";

function buildErrorMessage(result) {
  if (!result) return "Request failed.";

  if (result?.errors && typeof result.errors === "object") {
    const messages = Object.values(result.errors)
      .flat()
      .filter(Boolean);

    if (messages.length) {
      return messages.join("\n");
    }
  }

  if (result?.error) {
    return `${result.message || "Request failed."}\n${result.error}`;
  }

  return result?.message || "Request failed.";
}

async function getAuthHeaders(extraHeaders = {}) {
  const token = await AsyncStorage.getItem("auth_token");

  console.log("AUTH TOKEN =", token);

  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
}

export async function submitVictimReport(reportData) {
  console.log("submitVictimReport API_BASE_URL =", API_BASE_URL);
  console.log(
    "submitVictimReport payload =",
    JSON.stringify(reportData, null, 2)
  );

  if (!API_BASE_URL) {
    throw new Error("API base URL is missing.");
  }

  const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");
  const formData = new FormData();

  if (reportData.language) {
    formData.append("language", String(reportData.language));
  }

  if (reportData.reporter_role) {
    formData.append("reporter_role", String(reportData.reporter_role));
  }

  if (reportData.urgency) {
    formData.append("urgency", String(reportData.urgency));
  }

  if (reportData.case_type) {
    formData.append("case_type", String(reportData.case_type));
  }

  if (reportData.input_mode) {
    formData.append("input_mode", String(reportData.input_mode));
  }

  if (typeof reportData.details === "string" && reportData.details.trim()) {
    formData.append("details", reportData.details.trim());
  }

  if (reportData.latitude != null) {
    formData.append("latitude", String(reportData.latitude));
  }

  if (reportData.longitude != null) {
    formData.append("longitude", String(reportData.longitude));
  }

  if (Array.isArray(reportData.evidence)) {
    reportData.evidence.forEach((file) => {
      if (!file?.uri) return;

      formData.append("evidence[]", {
        uri: file.uri,
        name: file.name || `evidence-${Date.now()}`,
        type: file.mimeType || file.type || "application/octet-stream",
      });
    });
  }

  const headers = await getAuthHeaders();

  const response = await fetch(`${cleanBaseUrl}/api/victim-reports`, {
    method: "POST",
    headers,
    body: formData,
  });

  let result = null;

  try {
    result = await response.json();
  } catch (error) {
    result = null;
  }

  console.log("submitVictimReport status =", response.status);
  console.log(
    "submitVictimReport response =",
    JSON.stringify(result, null, 2)
  );

  if (!response.ok) {
    throw new Error(buildErrorMessage(result));
  }

  return result;
}

export async function fetchVictimReports(page = 1) {
  console.log("fetchVictimReports API_BASE_URL =", API_BASE_URL);

  if (!API_BASE_URL) {
    throw new Error("API base URL is missing.");
  }

  const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${cleanBaseUrl}/api/victim-reports?page=${page}`,
    {
      method: "GET",
      headers,
    }
  );

  let result = null;

  try {
    result = await response.json();
  } catch (error) {
    result = null;
  }

  console.log("fetchVictimReports status =", response.status);
  console.log("fetchVictimReports response =", JSON.stringify(result, null, 2));

  if (!response.ok) {
    throw new Error(buildErrorMessage(result));
  }

  return result;
}

export async function submitQuickEmergency(payload) {
  if (!API_BASE_URL) {
    throw new Error("API base URL is missing.");
  }

  const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");
  const headers = await getAuthHeaders({
    "Content-Type": "application/json",
  });

  const response = await fetch(
    `${cleanBaseUrl}/api/victim-reports/quick-emergency`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    }
  );

  let result = null;

  try {
    result = await response.json();
  } catch (error) {
    result = null;
  }

  console.log("submitQuickEmergency status =", response.status);
  console.log(
    "submitQuickEmergency response =",
    JSON.stringify(result, null, 2)
  );

  if (!response.ok) {
    throw new Error(buildErrorMessage(result));
  }

  return result;
}

export async function updateCaseAction(reportId, action, reason) {
  if (!API_BASE_URL) {
    throw new Error("API base URL is missing.");
  }

  const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");
  const headers = await getAuthHeaders({
    "Content-Type": "application/json",
  });

  const response = await fetch(
    `${cleanBaseUrl}/api/victim-reports/${reportId}/${action}`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        reason,
        motif: reason,
      }),
    }
  );

  let result = null;

  try {
    result = await response.json();
  } catch (error) {
    result = null;
  }

  console.log("updateCaseAction status =", response.status);
  console.log("updateCaseAction response =", JSON.stringify(result, null, 2));

  if (!response.ok) {
    throw new Error(buildErrorMessage(result));
  }

  return result;
}