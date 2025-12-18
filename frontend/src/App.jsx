import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [forms, setForms] = useState([]);
  const [activeForm, setActiveForm] = useState(null);
  const [view, setView] = useState("builder"); // builder | list | user
  const [answers, setAnswers] = useState({});

  // ================= INIT =================
  useEffect(() => {
    fetchForms();
  }, []);

  // ================= API =================
  const fetchForms = async () => {
    const res = await axios.get(`${API_URL}/forms`);
    setForms(res.data);
  };

  const fetchSingleForm = async (id) => {
    const res = await axios.get(`${API_URL}/forms/${id}`);
    setActiveForm(res.data);
    setAnswers({});
    setView("user");
  };

  // ================= BUILDER =================
  const createNewForm = () => {
    setActiveForm({
      title: "New Form",
      styles: {},
      fields: [],
    });
    setView("builder");
  };

  const addField = (type) => {
    setActiveForm((prev) => ({
      ...prev,
      fields: [
        ...prev.fields,
        {
          id: Date.now().toString(),
          type,
          label: `${type} field`,
          options:
            type === "dropdown" || type === "radio"
              ? ["Option 1"]
              : [],
        },
      ],
    }));
  };

  const updateField = (index, key, value) => {
    const updated = [...activeForm.fields];
    updated[index][key] = value;
    setActiveForm({ ...activeForm, fields: updated });
  };

  const updateOption = (fIndex, oIndex, value) => {
    const updated = [...activeForm.fields];
    updated[fIndex].options[oIndex] = value;
    setActiveForm({ ...activeForm, fields: updated });
  };

  const addOption = (fIndex) => {
    const updated = [...activeForm.fields];
    updated[fIndex].options.push("New Option");
    setActiveForm({ ...activeForm, fields: updated });
  };

  const saveForm = async () => {
    await axios.post(`${API_URL}/forms`, activeForm);
    alert("Form saved successfully");
    fetchForms();
    setView("list");
  };

  // ================= USER SUBMIT =================
  const submitForm = async () => {
    if (!Object.keys(answers).length) {
      alert("Please fill the form");
      return;
    }

    await axios.post(
      `${API_URL}/forms/${activeForm._id}/submit`,
      answers
    );

    alert("Response submitted");
    setAnswers({});
    setView("list");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 to-purple-50">
      {/* HEADER */}
      <header className="bg-indigo-600 text-white px-6 py-4 flex justify-between items-center shadow">
        <h1 className="text-xl font-bold tracking-wide">
          ⚡ No-Code Form Builder
        </h1>
        <div className="space-x-2">
          <button
            onClick={createNewForm}
            className="bg-white text-indigo-600 px-4 py-1 rounded font-medium"
          >
            New Form
          </button>
          <button
            onClick={() => setView("list")}
            className="border border-white px-4 py-1 rounded"
          >
            Manage Forms
          </button>
        </div>
      </header>

      <main className="p-6 max-w-5xl mx-auto">
        {/* ================= BUILDER ================= */}
        {view === "builder" && activeForm && (
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">
              🛠️ Form Builder
            </h2>

            <input
              className="w-full border p-3 rounded mb-6"
              placeholder="Form title"
              value={activeForm.title}
              onChange={(e) =>
                setActiveForm({ ...activeForm, title: e.target.value })
              }
            />

            {/* Add buttons */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => addField("text")}
                className="bg-indigo-500 text-white px-4 py-2 rounded"
              >
                + Text
              </button>
              <button
                onClick={() => addField("dropdown")}
                className="bg-indigo-500 text-white px-4 py-2 rounded"
              >
                + Dropdown
              </button>
              <button
                onClick={() => addField("radio")}
                className="bg-indigo-500 text-white px-4 py-2 rounded"
              >
                + Radio
              </button>
            </div>

            {/* Fields */}
            {activeForm.fields.map((f, i) => (
              <div
                key={f.id}
                className="border rounded-lg p-4 mb-4 bg-gray-50"
              >
                <div className="flex justify-between items-center mb-2">
                  <input
                    className="border p-2 rounded w-full mr-3"
                    value={f.label}
                    onChange={(e) =>
                      updateField(i, "label", e.target.value)
                    }
                  />
                  <span className="text-sm text-gray-500 uppercase">
                    {f.type}
                  </span>
                </div>

                {/* Options UI */}
                {(f.type === "dropdown" || f.type === "radio") && (
                  <div className="mt-2 space-y-2">
                    {f.options.map((opt, oi) => (
                      <input
                        key={oi}
                        className="border p-2 rounded w-full"
                        value={opt}
                        onChange={(e) =>
                          updateOption(i, oi, e.target.value)
                        }
                        placeholder="Option text"
                      />
                    ))}
                    <button
                      onClick={() => addOption(i)}
                      className="text-indigo-600 text-sm"
                    >
                      + Add Option
                    </button>
                  </div>
                )}
              </div>
            ))}

            <button
              onClick={saveForm}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded"
            >
              Save Form
            </button>
          </div>
        )}

        {/* ================= LIST ================= */}
        {view === "list" && (
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">
              📋 All Forms
            </h2>

            {forms.map((f) => (
              <div
                key={f._id}
                className="flex justify-between items-center border-b py-3"
              >
                <span className="font-medium">{f.title}</span>
                <button
                  onClick={() => fetchSingleForm(f._id)}
                  className="text-indigo-600"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ================= USER VIEW ================= */}
        {view === "user" && activeForm && (
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold mb-6">
              {activeForm.title}
            </h2>

            {activeForm.fields.map((f) => (
              <div key={f.id} className="mb-5">
                <label className="block font-medium mb-2">
                  {f.label}
                </label>

                {/* TEXT */}
                {f.type === "text" && (
                  <input
                    className="w-full border p-3 rounded"
                    value={answers[f.id] || ""}
                    onChange={(e) =>
                      setAnswers({ ...answers, [f.id]: e.target.value })
                    }
                  />
                )}

                {/* DROPDOWN */}
                {f.type === "dropdown" && (
                  <select
                    className="w-full border p-3 rounded"
                    value={answers[f.id] || ""}
                    onChange={(e) =>
                      setAnswers({ ...answers, [f.id]: e.target.value })
                    }
                  >
                    <option value="">Select</option>
                    {f.options.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                )}

                {/* RADIO */}
                {f.type === "radio" && (
                  <div className="space-y-2">
                    {f.options.map((opt) => (
                      <label
                        key={opt}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="radio"
                          name={f.id}
                          value={opt}
                          checked={answers[f.id] === opt}
                          onChange={() =>
                            setAnswers({ ...answers, [f.id]: opt })
                          }
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <button
              onClick={submitForm}
              className="bg-indigo-600 text-white px-8 py-2 rounded mt-4"
            >
              Submit
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
