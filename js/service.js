// Service request form: logs the request to Google Sheets, then opens WhatsApp.
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbznIkznu-bxZXx9IL1In2cSLZUnE3HtX9wij2Hof40a8lali4sdHKkmvt1iaCsyCy371A/exec";
const WHATSAPP_NUMBER = "919963710994"; // digits only, with country code

const form = document.getElementById("serviceForm");
const statusBox = document.getElementById("formStatus");

function showStatus(text, type) {
  statusBox.textContent = text;
  statusBox.className = `fw-semibold mt-3 mb-0 text-${type}`;
}

// Accepts 9876543210, 09876543210 or +91 98765 43210
function isValidPhone(value) {
  const compact = value.replace(/[\s-]/g, "");
  return /^(\+91|91|0)?[6-9]\d{9}$/.test(compact);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {};
  for (const key of ["name", "phone", "service", "issue", "address"]) {
    data[key] = form.elements[key].value.trim();
  }

  if (Object.values(data).some((value) => !value)) {
    showStatus("Please fill all fields.", "danger");
    return;
  }
  if (!isValidPhone(data.phone)) {
    showStatus("Please enter a valid 10-digit mobile number.", "danger");
    return;
  }

  // Save to Google Sheets. "no-cors" hides the reply, so only network
  // failures can be detected here.
  const saved = fetch(SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    body: JSON.stringify(data)
  });

  const message = `Service Request

Name: ${data.name}
Phone: ${data.phone}
Service: ${data.service}
Issue: ${data.issue}
Address: ${data.address}`;

  // Opened directly inside the click so pop-up blockers allow it.
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener"
  );

  showStatus("Almost done: press Send in WhatsApp to confirm your request.", "success");
  form.reset();

  saved.catch((error) => {
    console.error("Could not save the request:", error);
  });
});
