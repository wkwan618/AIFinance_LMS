# Dify YAML Workflow — Lesson Notes

## What is Dify?

Dify is an open-source platform for building AI applications visually. Instead of writing code, you connect **nodes** on a canvas — each node performs a specific task (e.g., receive input, call an LLM, output results). The workflow is exported as a **YAML DSL file** that you can share, import, and modify.

**Why Dify for Finance?** It lets you build AI-powered tools (like our Termsheet Extractor) without coding, making it accessible to finance professionals.

---

## Our FCN Termsheet Extractor Workflow

Here is the actual Dify workflow we built for the FCN Termsheet Extractor:

![Dify FCN Termsheet Extractor Workflow](/static/dify_workflow_screenshot.png)

The workflow follows a simple 4-node pipeline:

| Node | Type | Purpose |
|------|------|---------|
| **START** | Start | User uploads a document (the FCN termsheet PDF). Input variable: `text` (required) |
| **DOC EXTRACTOR** | Document Extractor | Extracts raw text from the uploaded document, preparing it for processing. Input: `Start.text` |
| **FCN EXTRACTOR** | LLM (gpt-4.1-mini) | The AI engine — takes the extracted text and parses it into structured FCN data (issuer, barriers, coupon, underlyings, etc.) |
| **END** | End | Returns the final output: `FCN Extractor.text` as a String |

**Key insight:** The flow is linear — each node feeds into the next. The DOC EXTRACTOR handles the messy work of reading the PDF, so the LLM can focus purely on understanding the financial content.

### Real-World Application: FCN Portfolio Manager

This Dify workflow has been integrated into an actual FCN Portfolio application. Users can upload a termsheet PDF directly, and the AI extracts all the key fields automatically — no manual data entry needed.

![FCN Portfolio App — Term Sheet Upload](/static/fcn_app_screenshot.png)

The app shows an **FCN Portfolio** table with all tracked notes (issuer, underlyings, prices, barriers, coupon, maturity, status). When adding a new FCN, users can choose between:

- **Manual Entry** — fill in each field by hand
- **Term Sheet Upload** — upload a PDF and let the Dify workflow extract everything automatically

This is the power of connecting an AI workflow to a real application — what used to take 15–20 minutes of manual reading and data entry now happens in seconds.

---

## Core Concepts

### Workflow vs. Chatflow

| Feature | Workflow | Chatflow |
|---------|----------|----------|
| Purpose | One-shot task (input → output) | Multi-turn conversation |
| Use Case | Extract data from a termsheet | Q&A chatbot |
| Memory | No conversation memory | Maintains context |

**For our Termsheet Extractor, we use a Workflow** — the user uploads a termsheet, and the AI extracts structured data in one pass.

### Node Types We Use

1. **Start** — Defines input variables (e.g., file upload)
2. **Doc Extractor** — Reads text from uploaded documents (PDF, Word, etc.)
3. **LLM** — Calls a language model with a prompt template
4. **End** — Returns the final output

### Additional Node Types (For Extensions)

5. **Code** — Runs Python/JS to post-process output
6. **If/Else** — Conditional branching logic
7. **Template** — Formats variables into strings
8. **HTTP Request** — Call external APIs

---

## Building the Workflow Step-by-Step

### Step 1: Create the Workflow

1. Log in to Dify → Click **"Create from Blank"** → Select **"Workflow"**
2. Name it: `FCN Termsheet Extractor`

### Step 2: Configure the Start Node

Add an input variable:
- **Variable Name:** `text`
- **Type:** File (document upload)
- **Required:** Yes
- This is where the user uploads their FCN termsheet PDF

### Step 3: Add the Doc Extractor Node

Connect Start → Doc Extractor:
- **Input Variable:** `Start.text` (the uploaded file)
- This node reads the PDF and extracts all text content
- No configuration needed — it handles PDF, Word, and other document formats automatically

### Step 4: Add the FCN Extractor (LLM Node)

Connect Doc Extractor → FCN Extractor and configure:

- **Model:** gpt-4.1-mini (Chat mode)
- **System Prompt:**

```
You are a structured finance analyst. Extract key information from the Fixed Coupon Note (FCN) termsheet provided.

Return a JSON object with the following fields:
{
  "issuer": "",
  "trade_date": "",
  "maturity_date": "",
  "tenor": "",
  "nominal_amount": "",
  "currency": "",
  "coupon_rate": "",
  "coupon_frequency": "",
  "underlyings": [],
  "strike_level_pct": "",
  "knock_in_barrier_pct": "",
  "knock_in_type": "European (EKI) or American (AKI)",
  "knock_out_level_pct": "",
  "knock_out_observation": "Daily / Monthly / At Maturity",
  "initial_prices": {},
  "calculated_barriers": {
    "strike_prices": {},
    "ki_prices": {},
    "ko_prices": {}
  },
  "settlement_type": "",
  "day_count": "",
  "key_risks": []
}

Be precise with numbers. Calculate dollar values from percentages where initial prices are available.
```

- **User Prompt:** `{{doc_extractor.text}}` (the extracted document text)

### Step 5: Configure the End Node

Connect FCN Extractor → End:
- **Output variable:** `FCN Extractor.text` (type: String)
- This returns the structured JSON extraction result

---

## The YAML DSL File

When you export this workflow, Dify generates a YAML file. Here is what our FCN Termsheet Extractor looks like in DSL format:

```yaml
app:
  name: FCN Termsheet Extractor
  mode: workflow
  description: Extract structured data from FCN termsheets using AI

workflow:
  graph:
    edges:
      - source: start
        target: doc_extractor
      - source: doc_extractor
        target: fcn_extractor
      - source: fcn_extractor
        target: end

    nodes:
      - id: start
        type: start
        data:
          variables:
            - variable: text
              label: Upload FCN Termsheet
              type: file
              required: true

      - id: doc_extractor
        type: doc-extractor
        data:
          input_variable:
            value_selector:
              - start
              - text

      - id: fcn_extractor
        type: llm
        data:
          model:
            provider: openai
            name: gpt-4.1-mini
            mode: chat
          prompt_template:
            - role: system
              text: |
                You are a structured finance analyst.
                Extract key information from the FCN
                termsheet. Return a JSON object with
                fields: issuer, trade_date, maturity_date,
                coupon_rate, underlyings, strike_level_pct,
                knock_in_barrier_pct, knock_in_type,
                knock_out_level_pct, initial_prices,
                calculated_barriers, key_risks.
            - role: user
              text: "{{#doc_extractor.text#}}"

      - id: end
        type: end
        data:
          outputs:
            - variable: extracted_data
              value_selector:
                - fcn_extractor
                - text
```

### Reading the YAML

| Section | Purpose |
|---------|---------|
| `app` | Metadata — name, type, description |
| `workflow.graph.edges` | Connections between nodes (the arrows on canvas) |
| `workflow.graph.nodes` | Each node's configuration |
| `data.variables` | Input/output variable definitions |
| `data.model` | Which LLM to use and settings |
| `data.prompt_template` | System and user prompts with variable references |
| `value_selector` | How variables flow between nodes (e.g., `doc_extractor.text`) |

---

## Importing a YAML Workflow

1. Go to Dify → **Studio** → Click **"Import DSL File"**
2. Select the `.yml` file (or paste the URL)
3. The workflow appears on the canvas — all nodes and connections restored
4. **Important:** API keys are NOT included in exports — you'll need to configure your model provider after import

---

## Extending the Workflow

### Add a Code Node for Post-Processing

Insert a Code node between FCN Extractor and End for validation:

```python
import json

def main(llm_output: str) -> dict:
    try:
        data = json.loads(llm_output)

        # Validate required fields
        required = ["issuer", "coupon_rate", "knock_in_barrier_pct", "knock_in_type"]
        missing = [f for f in required if not data.get(f)]

        if missing:
            data["_warnings"] = f"Missing fields: {', '.join(missing)}"

        # Add risk assessment based on KI barrier level
        ki = float(data.get("knock_in_barrier_pct", "0").replace("%", ""))
        if ki <= 50:
            data["_risk_level"] = "HIGH — KI barrier is very low"
        elif ki <= 65:
            data["_risk_level"] = "MODERATE — standard KI level"
        else:
            data["_risk_level"] = "LOW — KI barrier is relatively high"

        return {"result": json.dumps(data, indent=2)}
    except:
        return {"result": llm_output}
```

### Add Comparison Logic (If/Else Node)

Want to flag dangerous FCNs automatically?

```yaml
- id: ifelse_1
  type: if-else
  data:
    conditions:
      - variable: "{{code_1.result}}"
        comparison_operator: contains
        value: "HIGH"
    if_branch: warning_node
    else_branch: end
```

### Add a Second LLM for Risk Commentary

Chain another LLM node after extraction:

```
Given this extracted FCN data: {{fcn_extractor.text}}

Write a 3-sentence risk assessment for a retail investor,
covering: (1) worst-case loss scenario, (2) probability
context, (3) whether the coupon adequately compensates
for the risk taken.
```

---

## Key Takeaways

1. **YAML DSL** is Dify's portable format — export, share, and import workflows across teams
2. **Nodes are building blocks** — Start → Doc Extractor → LLM → End is the basic pattern
3. **Variables flow through edges** — use `{{#node_id.variable#}}` syntax to pass data
4. **Doc Extractor** handles PDF/document reading so the LLM focuses on understanding
5. **No coding required** to build — but Code nodes add power for validation/post-processing
6. **Finance application** — extract, validate, and assess structured products automatically

---

## Exercise (If Time Permits)

1. Import the YAML above into a Dify workspace
2. Upload the GOOGL + MRVL termsheet PDF
3. Run the workflow and examine the extracted JSON
4. Try modifying the prompt to also extract **coupon payment dates**
5. Add an If/Else node to flag if `knock_in_type` is "American (AKI)" with a warning message
