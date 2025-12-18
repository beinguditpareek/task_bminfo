const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ================= DB CONNECTION =================
mongoose
  .connect("mongodb://127.0.0.1:27017/formbuilder")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ DB Error:", err));

// ================= MODELS =================

// Form Schema
const FormSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    styles: {
      backgroundColor: { type: String, default: "#ffffff" },
      textColor: { type: String, default: "#000000" },
    },
    fields: [
      {
        id: { type: String, required: true },
        type: {
          type: String,
          enum: ["text", "dropdown", "radio"], // ✅ FIX HERE
          required: true,
        },
        label: { type: String, required: true },
        placeholder: { type: String },
        options: {
          type: [String],
          default: [],
        },
      },
    ],
  },
  { timestamps: true }
);

// Response Schema
const ResponseSchema = new mongoose.Schema(
  {
    formId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Form",
      required: true,
    },
    data: {
      type: Object,
      required: true,
    },
  },
  { timestamps: true }
);

const Form = mongoose.model("Form", FormSchema);
const Response = mongoose.model("Response", ResponseSchema);

// ================= ROUTES =================

// 🔹 CREATE FORM
app.post("/api/forms", async (req, res) => {
  try {
    let { title, styles, fields } = req.body;

    // Safety: parse fields if string
    if (typeof fields === "string") {
      fields = JSON.parse(fields);
    }

    if (!Array.isArray(fields)) {
      return res.status(400).json({ error: "Fields must be an array" });
    }

    const form = await Form.create({
      title,
      styles,
      fields,
    });

    res.json(form);
  } catch (error) {
    console.error("Create Form Error:", error);
    res.status(400).json({ error: error.message });
  }
});

// 🔹 GET ALL FORMS
app.get("/api/forms", async (req, res) => {
  const forms = await Form.find().sort({ createdAt: -1 });
  res.json(forms);
});

// 🔹 GET SINGLE FORM
app.get("/api/forms/:id", async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ error: "Form not found" });
    }
    res.json(form);
  } catch (error) {
    res.status(400).json({ error: "Invalid Form ID" });
  }
});

// 🔹 SUBMIT FORM RESPONSE
app.post("/api/forms/:id/submit", async (req, res) => {
  try {
    await Response.create({
      formId: req.params.id,
      data: req.body,
    });

    res.json({ message: "✅ Response submitted successfully" });
  } catch (error) {
    console.error("Submit Error:", error);
    res.status(400).json({ error: error.message });
  }
});

// 🔹 GET FORM RESPONSES (ADMIN)
app.get("/api/forms/:id/responses", async (req, res) => {
  const responses = await Response.find({ formId: req.params.id });
  res.json(responses);
});

// ================= SERVER =================
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});
